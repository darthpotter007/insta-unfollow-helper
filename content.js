// Helper to read cookies (required to fetch CSRF token and App configuration details)
function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
}

// Crucial: This normalizes any variation of Instagram's ID keys to a clean String
function getUserId(user) {
  const idValue = user.pk || user.pk_id || user.id;
  return idValue ? String(idValue) : null;
}

// Global listen event from the popup window
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "FETCH_LISTS") {
    runScan().then(sendResponse).catch(err => sendResponse({ error: err.message }));
    return true; // Keep message port open for async handling
  }
  
  if (request.action === "UNFOLLOW_USER") {
    unfollowUser(request.userId).then(sendResponse);
    return true;
  }
});

// A robust helper that paginates through Instagram's lists until it retrieves everyone
async function fetchAllUsers(baseUrl, headers) {
  let allUsers = [];
  let nextMaxId = null;
  let hasMore = true;
  let requestCount = 0;
  
  // Safety cap to prevent rate limits (e.g., stop after 50 pages / 10,000 users)
  const maxRequests = 50; 

  while (hasMore && requestCount < maxRequests) {
    let url = baseUrl;
    if (nextMaxId) {
      const separator = baseUrl.includes('?') ? '&' : '?';
      url = `${baseUrl}${separator}max_id=${encodeURIComponent(nextMaxId)}`;
    }

    const response = await fetch(url, { headers });
    if (!response.ok) {
      throw new Error(`Instagram API error: ${response.statusText}`);
    }

    const data = await response.json();
    const users = data.users || [];
    allUsers = allUsers.concat(users);

    nextMaxId = data.next_max_id; // Instagram's cursor for the next page
    hasMore = !!nextMaxId;
    requestCount++;
    
    // Introduce a short delay (500ms) between page requests to avoid rate limits
    if (hasMore) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  return allUsers;
}

async function runScan() {
  const myId = getCookie('ds_user_id');
  const csrfToken = getCookie('csrftoken');
  
  if (!myId || !csrfToken) {
    throw new Error("Unable to read session credentials. Make sure you are fully logged in to Instagram.");
  }

  const appId = "936619743392459"; 

  const headers = {
    "X-CSRFToken": csrfToken,
    "X-IG-App-ID": appId,
    "X-Requested-With": "XMLHttpRequest"
  };

  // 1. Fetch ALL Following
  const followingUrl = `https://www.instagram.com/api/v1/friendships/${myId}/following/?count=200`;
  const following = await fetchAllUsers(followingUrl, headers);

  // 2. Fetch ALL Followers
  const followersUrl = `https://www.instagram.com/api/v1/friendships/${myId}/followers/?count=200`;
  const followers = await fetchAllUsers(followersUrl, headers);

  // Map to string-based IDs
  const followerIds = new Set(
    followers.map(u => getUserId(u)).filter(id => id !== null)
  );

  // Determine who you follow but doesn't follow you back, using exact string matching
  const nonFollowers = following.filter(user => {
    const id = getUserId(user);
    if (!id) return false;
    return !followerIds.has(id);
  });

  return { nonFollowers };
}

async function unfollowUser(userId) {
  const csrfToken = getCookie('csrftoken');
  const appId = "936619743392459";

  const headers = {
    "Content-Type": "application/x-www-form-urlencoded",
    "X-CSRFToken": csrfToken,
    "X-IG-App-ID": appId,
    "X-Requested-With": "XMLHttpRequest"
  };

  try {
    const response = await fetch(`https://www.instagram.com/api/v1/friendships/destroy/${userId}/`, {
      method: 'POST',
      headers: headers
    });
    const result = await response.json();
    return { success: result.status === 'ok' };
  } catch (error) {
    return { success: false, error: error.message };
  }
}