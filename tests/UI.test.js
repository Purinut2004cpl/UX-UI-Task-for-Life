const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const os = require('os');
const path = require('path');

// ✅ สร้าง user-data-dir แบบ unique ชั่วคราว
const userDataDir = path.join(os.tmpdir(), `chrome-profile-${Date.now()}-${Math.random()}`);

async function safeClick(driver, element) {
  await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' });", element);
  await driver.wait(until.elementIsVisible(element), 15000);
  await driver.wait(until.elementIsEnabled(element), 5000);
  try {
    await element.click();
  } catch (err) {
    console.warn('⚠️ Standard click failed, fallback to JS click:', err.message);
    await driver.executeScript("arguments[0].click();", element);
  }
}

describe('UI Flow Test Suite', () => {
  test('should complete full task flow', async () => {
    const options = new chrome.Options();
    options
      .addArguments('--no-sandbox')
      .addArguments('--disable-dev-shm-usage')
      .addArguments('--disable-gpu')
      .addArguments('--start-maximized')
      .addArguments(`--user-data-dir=${userDataDir}`); // ✅ เพิ่มเพื่อไม่ให้ชน

    const driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    try {
      await driver.get('http://localhost:3000');
      await driver.sleep(1000);

      // Register
      await safeClick(driver, await driver.findElement(By.linkText('Register')));
      await driver.wait(until.elementLocated(By.name('username')), 10000);

      await driver.findElement(By.name('username')).sendKeys('testuser');
      await driver.findElement(By.name('password')).sendKeys('password123');
      await driver.findElement(By.id('confirmPassword')).sendKeys('password123');
      await safeClick(driver, await driver.findElement(By.css('form button[type="submit"]')));

      // Login
      await driver.wait(until.elementLocated(By.name('username')), 10000);
      await driver.findElement(By.name('username')).sendKeys('testuser');
      await driver.findElement(By.name('password')).sendKeys('password123');
      await safeClick(driver, await driver.findElement(By.css('form[action="/login"] button.login-button')));
      await driver.sleep(1000);

      // Notification
      await safeClick(driver, await driver.findElement(By.css('a.boxtext[href="/notification"]')));
      await driver.wait(until.urlContains('notification'), 10000);

      // Tasklist
      await safeClick(driver, await driver.findElement(By.css('a.boxtext[href="/tasklist"]')));
      await driver.wait(until.elementLocated(By.id('taskname')), 15000);

      // Add 4 Tasks
      for (let i = 0; i < 4; i++) {
        const nameInput = await driver.findElement(By.id('taskname'));
        const descInput = await driver.findElement(By.id('taskdescription'));
        const priorityInput = await driver.findElement(By.id('taskpriority'));

        await nameInput.clear();
        await nameInput.sendKeys('test');
        await descInput.clear();
        await descInput.sendKeys('test');
        await priorityInput.clear();
        await priorityInput.sendKeys('test');

        await safeClick(driver, await driver.findElement(By.css('form.addnewform button[type="submit"]')));
        await driver.sleep(500);
      }

      // Delete First Task
      await safeClick(driver, await driver.findElement(By.xpath("//button[contains(text(), 'Setting Task')]")));
      await safeClick(driver, await driver.findElement(By.css("form[action='/task/deleteFirst'] button")));
      await driver.sleep(500);

      // Delete Last Task
      await safeClick(driver, await driver.findElement(By.xpath("//button[contains(text(), 'Setting Task')]")));
      await safeClick(driver, await driver.findElement(By.css("form[action='/task/deleteLast'] button")));
      await driver.sleep(500);

      // Delete Selected Task
      await safeClick(driver, await driver.findElement(By.xpath("//button[contains(text(), 'Setting Task')]")));
      await safeClick(driver, await driver.findElement(By.css("select[name='taskId'] option")));
      await safeClick(driver, await driver.findElement(By.css("form[action='/task/delete'] button")));
      await driver.sleep(500);

      // Edit & Save
      await safeClick(driver, await driver.findElement(By.xpath("//button[contains(text(), 'Edit Task')]")));
      await safeClick(driver, await driver.findElement(By.xpath("//form[contains(@id, 'editForm')]//button[text()='Save Changes']")));
      await driver.sleep(500);

      // Logout
      try {
        const logoutBtn = await driver.findElement(By.css('form[action="/logout"] button.nav-button'));
        await safeClick(driver, logoutBtn);
        await driver.sleep(1000);
      } catch (err) {
        console.warn('⚠️ ไม่พบปุ่ม Logout');
      }

    } catch (err) {
      console.error('❌ Error occurred:', err);
      try {
        const screenshot = await driver.takeScreenshot();
        fs.writeFileSync('error_screenshot.png', screenshot, 'base64');
        console.log('📸 Saved error screenshot: error_screenshot.png');
      } catch (sErr) {
        console.warn('⚠️ Failed to take screenshot:', sErr.message);
      }
      throw err;
    } finally {
      await driver.quit();
    }
  }, 80000);
});
