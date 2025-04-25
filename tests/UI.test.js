const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome'); // ✅ ใช้ Chrome options
const os = require('os');
const path = require('path');

describe('UI Flow Test Suite', () => {
  test('should complete full task flow', async () => {
    // ✅ สร้าง user-data-dir แบบไม่ซ้ำกัน
    const userDataDir = path.join(os.tmpdir(), `chrome-profile-${Date.now()}`);
    const options = new chrome.Options();

    options
      .addArguments('--no-sandbox')
      .addArguments('--disable-dev-shm-usage')
      .addArguments('--disable-gpu')
      .addArguments(`--user-data-dir=${userDataDir}`);
      // ❌ ไม่ใส่ '--headless' เพื่อให้เห็น browser

    const driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    try {
      // 1. หน้า Main
      await driver.get('http://localhost:3000');
      await driver.sleep(1000);

      // 2. ไป Register
      await driver.findElement(By.linkText('Register')).click();
      await driver.wait(until.urlContains('register'), 2000);

      // 3. Register
      await driver.findElement(By.name('username')).sendKeys('testuser');
      await driver.findElement(By.name('password')).sendKeys('password123');
      await driver.findElement(By.id('confirmPassword')).sendKeys('password123');
      const registerBtn = await driver.findElement(By.css('form button[type="submit"]'));
      await driver.executeScript("arguments[0].scrollIntoView(true);", registerBtn);
      await driver.sleep(300);
      await driver.executeScript("arguments[0].click();", registerBtn);

      // 4. Login
      await driver.findElement(By.name('username')).sendKeys('testuser');
      await driver.findElement(By.name('password')).sendKeys('password123');
      await driver.findElement(By.css('form[action="/login"] button.login-button')).click();
      await driver.sleep(1000);

      // ไปหน้า Notification
      const notifLink = await driver.findElement(By.css('a.boxtext[href="/notification"]'));
      await driver.executeScript("arguments[0].scrollIntoView(true);", notifLink);
      await driver.sleep(300);
      await driver.executeScript("arguments[0].click();", notifLink);
      await driver.wait(until.urlContains('notification'), 5000);

      // ไปหน้า Tasklist
      const taskLink = await driver.findElement(By.css('a.boxtext[href="/tasklist"]'));
      await driver.executeScript("arguments[0].scrollIntoView(true);", taskLink);
      await driver.sleep(300);
      await driver.executeScript("arguments[0].click();", taskLink);
      await driver.wait(until.urlContains('tasklist'), 5000);

      // เพิ่ม Task 4 รายการ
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

        const addBtn = await driver.findElement(By.css('form.addnewform button[type="submit"]'));
        await driver.executeScript("arguments[0].scrollIntoView(true);", addBtn);
        await driver.sleep(300);
        await driver.executeScript("arguments[0].click();", addBtn);
        await driver.sleep(500);
      }

      // Delete First Task
      await driver.findElement(By.xpath("//button[contains(text(), 'Setting Task')]")).click();
      await driver.sleep(300);
      await driver.findElement(By.css("form[action='/task/deleteFirst'] button")).click();
      await driver.sleep(500);

      // Delete Last Task
      await driver.findElement(By.xpath("//button[contains(text(), 'Setting Task')]")).click();
      await driver.sleep(300);
      await driver.findElement(By.css("form[action='/task/deleteLast'] button")).click();
      await driver.sleep(500);

      // Delete Selected Task
      await driver.findElement(By.xpath("//button[contains(text(), 'Setting Task')]")).click();
      await driver.sleep(300);
      await driver.findElement(By.css("select[name='taskId'] option")).click();
      await driver.findElement(By.css("form[action='/task/delete'] button")).click();
      await driver.sleep(500);

      // Edit & Save
      await driver.findElement(By.xpath("//button[contains(text(), 'Edit Task')]")).click();
      await driver.sleep(300);
      await driver.findElement(By.xpath("//form[contains(@id, 'editForm')]//button[text()='Save Changes']")).click();
      await driver.sleep(500);

      try {
        const logoutBtn = await driver.findElement(By.css('form[action="/logout"] button.nav-button'));
        await driver.executeScript("arguments[0].scrollIntoView(true);", logoutBtn);
        await driver.sleep(300);
        await logoutBtn.click();
        await driver.sleep(1000);
      } catch (err) {
        console.warn('⚠️ ไม่พบปุ่ม Logout');
      }

    } catch (err) {
      console.error('❌ Error occurred:', err);
      throw err; // ส่งให้ Jest รู้ว่าเทสต์ล้มเหลว
    } finally {
      await driver.quit();
    }
  }, 40000); // Timeout 40 วิสำหรับ test นี้
});
