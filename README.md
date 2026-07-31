# Insta Unfollow Helper

A lightweight, local Chrome Extension designed to help you find and review accounts you follow on Instagram who do not follow you back. 

This tool presents users one-by-one in a card-based interface, giving you total control over whether to unfollow them, skip them for now, or keep (whitelist) them permanently so you aren't asked about them again.

---

## Features
- **Privacy First:** Runs entirely inside your browser. Your password and session data never leave your computer.
- **Card-by-Card Review:** Lets you manually review accounts before actioning, avoiding accidental unfollows of creators, celebrities, or friends.
- **Whitelisting:** Save accounts you want to keep following (like Kyle Lowry) so they are filtered out of future scans.
- **Reset Function:** Clear your whitelist at any time to do a fresh, complete reassessment of your following list.
- **Automatic Pagination:** Safely cycles through all pages of your followers and following lists for accuracy.

---

## Installation Instructions

Because this is a custom tool, you must load it into Chrome manually using Developer Mode:

1. **Download the code:** 
   - Click the green **Code** button on this GitHub page and select **Download ZIP** (or clone the repository if you are comfortable with Git).
   - Extract/Unzip the downloaded folder to a location on your computer.

2. **Load the Extension into Chrome:**
   - Open Google Chrome and navigate to: `chrome://extensions/`
   - In the top right corner of the page, toggle **Developer mode** to **ON**.
   - In the top left corner, click the **Load unpacked** button.
   - Select the extracted folder containing the extension files.

---

## How to Use It

1. Open Chrome and navigate to [Instagram](https://www.instagram.com). Ensure you are logged into your account.
2. Click the puzzle piece icon (Extensions) in your Chrome toolbar and select **Insta Unfollow Helper**.
3. Click **Scan Followers** to fetch your lists.
4. Review your accounts:
   - **Unfollow:** Sends a request to unfollow the current user and loads the next one.
   - **Keep (Whitelist):** Saves the user to your local whitelist so they won't appear in future scans, then loads the next user.
   - **Skip:** Moves to the next account without unfollowing or whitelisting them.
5. If you want to start completely fresh and review your whitelisted accounts again, click **Reset Whitelist** on the start screen.

---

## Safety & Rate Limit Warnings

To keep your Instagram account safe:
- **Pacing is key:** Even though you are clicking manually, try not to click "Unfollow" too rapidly. Instagram monitors accounts for repetitive robotic activity.
- **Daily Limits:** We recommend unfollowing no more than 50-100 accounts per day. Exceeding these thresholds may trigger temporary "action blocks" or safety checks from Instagram.
- **Disclaimer:** This tool is for educational purposes. It uses Instagram's private web endpoints to fetch lists. Changes to Instagram's web application structure may occasionally cause the extension to stop functioning until the code is updated. Use at your own risk.