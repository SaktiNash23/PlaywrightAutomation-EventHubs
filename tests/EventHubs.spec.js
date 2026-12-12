const { test, expect } = require('@playwright/test');

//InstAddr
const instAddrEmail = "sativelPlaywright"
const instAddrPassword = "Newpassword1"
const password = "Newpassword1!"
let tempEmail = ""

//TODO:
//Add API network request calling to automatically login and book (this can be a separate test case)
//Dynamically add more tickets based on how many ticket are set in variable
//Add a calculation to check the final price of tickets when ticket count is dynamic


https://github.com/SaktiNash23/PlaywrightAutomation-EventHubs.git
test("EventHubs Booking Flow", async ({page})=>
{
    await page.goto("https://eventhub.rahulshettyacademy.com/login")
    await expect(page.locator("div h2").last()).toContainText("The #1 QA Practice Hubfor Automation Engineers", {timeout: 10 * 1000});

    //Login
    await page.locator("#email").fill("sativel@hotmail.com")
    await page.locator("#password").fill("Newpassword1!")
    await page.locator("#login-btn").click()
    await expect(page.locator("div h1")).toContainText("Discover & Book", {timeout: 10 * 1000});

    await page.locator("a[href='/events/285']").last().click()//Click "Book Now" button for the first event
    await expect(page.locator("div h1")).toContainText("Dilli Diwali Mela", {timeout: 10 * 1000});

    //Validate event details
    await expect(page.locator("div p.text-sm").nth(0)).toContainText("Wednesday, 21 October")//Date
    await expect(page.locator("div p.text-sm").nth(1)).toContainText("01:00 am")//Time
    await expect(page.locator("div p.text-sm").nth(2)).toContainText("Pragati Maidan Exhibition Grounds")//Venue
    await expect(page.locator("div p.text-sm").nth(3)).toContainText("Delhi")//Venue
    await expect(page.locator("div p.text-sm").nth(4)).toContainText("/ 10000 seats")//Available Seats
    await expect(page.locator("div p.text-sm").nth(5)).toContainText("$300")//Price Per Ticket
    
    //Select number of tickets and confirm booking
    await page.getByRole('button', { name: '+' }).click() //Increase ticket count to 2
    await page.locator("#customerName").fill("Sativel Nathan")
    await page.locator("#customer-email").fill("sativel@hotmail.com")
    await page.locator("#phone").fill("+1234567890")
    await expect(page.locator(".text-indigo-700").last()).toContainText("$600")
    await page.locator("#confirm-booking").click()

    //Verify booking success message
    await expect(page.locator("div h3").first()).toContainText("Booking Confirmed!", {timeout: 10 * 1000});
    const bookingReference = await page.locator(".booking-ref").textContent();
    console.log("Booking Reference: " + bookingReference);
    await expect(page.locator(".booking-ref")).toContainText(bookingReference, {timeout: 10 * 1000});

});

test.only("EventHubs Membership Registration", async ({page})=>
{
    test.setTimeout(50 * 1000)

    //NOTE:
    //For now, need to manually check the Cloudflare verification
    //Find a way to either bypass the Cloudflare verification OR tick the checkbox to verify the user is not a bot

    await page.goto("https://m.kuku.lu/en.php")//InstAddr dummy mailbox

     // 1. Script hits the Cloudflare wall and pauses execution
    console.log('Waiting for manual CAPTCHA verification...');
    //await page.pause(); 

    await page.locator("div.mn-topnav-icon").first().click()//Click on the hamburger menu
    await page.locator("text='Account'").click()
    //await page.pause()
    await page.locator("#link_loginform").click()
    await page.locator("#user_number").fill(instAddrEmail)
    await page.locator("#user_password").fill(instAddrPassword)
    //await page.pause()
    await page.locator("a[href='javascript:checkLogin();']").click()
    //await page.pause()
    await page.locator("#area-confirm-dialog-button-ok").click()

    await page.locator("#link_addMailAddrByOnetime").click()
    tempEmail = await page.locator("div.noticebox u b").first().textContent()
    console.log("Temp Email: " + tempEmail)

    await page.goto("https://eventhub.rahulshettyacademy.com/login")
    await page.locator("a[href='/register']").click()
    await page.locator("#register-email").fill(tempEmail)
    await page.locator("#register-password").fill(password)
    await page.getByPlaceholder("Repeat your password").fill(password)
    await page.locator("#register-btn").click()
    await expect(page.locator("#user-email-display")).toContainText(tempEmail)//If registration successful, the email should be displayed in the top right corner of the page

});

//<a href="javascript:checkLogin();" class="force_center btn mn-btn">Log in</a>