let targetUsers = [];
let currentIndex = 0;

document.getElementById('scan-btn').addEventListener('click', startScan);
document.getElementById('reset-btn').addEventListener('click', handleResetWhitelist); // New listener
document.getElementById('unfollow-btn').addEventListener('click', handleUnfollow);
document.getElementById('keep-btn').addEventListener('click', handleKeep);
document.getElementById('skip-btn').addEventListener('click', handleSkip);

async function startScan() {
  showView('loading-view');
  
  // Get current active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (!tab || !tab.url.includes("instagram.com")) {
    alert("Please navigate to Instagram.com and open the extension again.");
    showView('setup-view');
    return;
  }

  // Ask content.js to scan
  chrome.tabs.sendMessage(tab.id, { action: "FETCH_LISTS" }, (response) => {
    if (!response || response.error) {
      alert("Error: " + (response?.error || "Could not connect to Instagram page. Reload the page and try again."));
      showView('setup-view');
      return;
    }

    const fetchedUsers = response.nonFollowers;

    // Load Whitelist from storage to filter them out
    chrome.storage.local.get(['whitelist'], (storageData) => {
      const whitelist = storageData.whitelist || [];
      
      // Filter out whitelisted accounts
      targetUsers = fetchedUsers.filter(u => !whitelist.includes(u.username));
      currentIndex = 0;

      if (targetUsers.length === 0) {
        showView('empty-view');
      } else {
        renderCard();
        showView('card-view');
      }
    });
  });
}

function renderCard() {
  if (currentIndex >= targetUsers.length) {
    showView('empty-view');
    return;
  }

  const user = targetUsers[currentIndex];
  document.getElementById('profile-pic').src = user.profile_pic_url || 'https://images.instagram.com/static/images/anonymousUser.jpg';
  document.getElementById('fullname').textContent = user.full_name || 'No Name Provided';
  document.getElementById('username').textContent = `@${user.username}`;
  document.getElementById('remaining-count').textContent = `Remaining to review: ${targetUsers.length - currentIndex}`;
}

async function handleUnfollow() {
  const user = targetUsers[currentIndex];
  disableButtons(true);
  
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.tabs.sendMessage(tab.id, { action: "UNFOLLOW_USER", userId: user.pk_id || user.id }, (response) => {
    disableButtons(false);
    if (response && response.success) {
      advanceQueue();
    } else {
      alert("Failed to unfollow. Try again or check if you are rate-limited.");
    }
  });
}

// Add user to local storage whitelist so they don't show up again
function handleKeep() {
  const user = targetUsers[currentIndex];
  chrome.storage.local.get(['whitelist'], (data) => {
    const list = data.whitelist || [];
    if (!list.includes(user.username)) {
      list.push(user.username);
      chrome.storage.local.set({ whitelist: list }, () => {
        advanceQueue();
      });
    } else {
      advanceQueue();
    }
  });
}

// Just skip for this session without saving to whitelist
function handleSkip() {
  advanceQueue();
}

// New logic to clear the whitelist
function handleResetWhitelist() {
  const confirmation = confirm("Are you sure you want to clear your whitelist? This will make the tool ask you about your kept accounts (like celebrities) again during scans.");
  
  if (confirmation) {
    chrome.storage.local.set({ whitelist: [] }, () => {
      alert("Whitelist cleared successfully!");
    });
  }
}

function advanceQueue() {
  currentIndex++;
  renderCard();
}

function disableButtons(status) {
  document.getElementById('unfollow-btn').disabled = status;
  document.getElementById('keep-btn').disabled = status;
  document.getElementById('skip-btn').disabled = status;
}

function showView(viewId) {
  const views = ['setup-view', 'loading-view', 'card-view', 'empty-view'];
  views.forEach(id => {
    const el = document.getElementById(id);
    if (id === viewId) {
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  });
}