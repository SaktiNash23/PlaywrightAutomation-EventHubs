const { test, expect, request } = require('@playwright/test');

//InstAddr
const instAddrEmail = "sativelPlaywright"
const instAddrPassword = "Newpassword1"
const email = "sativel@hotmail.com"
const password = "Newpassword1!"
const ticketCount_global = 4

//API Network Request Related Variables
const loginPayload = {email: email, password: password} //JSON payload for login API request
let loginToken_global = "" //We need this global variable, or else the token will be stuck in the scope of the beforeAll() function only.


//Booking Existing Event variables
const bookingEventName = "World Tech Summit"
const bookingEventDate = "Saturday, 18 April"
const bookingEventTime = "05:00 pm"
const bookingEventVenue = "Hyderabad, Hitech city"
const bookingEventCity = "Hyderabad"
const bookingEventAvailableSeats = "500"
const bookingEventPricePerTicket = 1500

//Create New Event variables
const createEventTitle = "APAS 4000"
const createEventDescription = "4000 Souls converged with APAS to form a single entity"
const createEventCategory = "Sports"
const createEventCity = "Australia"
const createEventVenue = "Terminal Fort Knot"
const createEventDateTime = "2026-12-30T00:30"
const createEventDate = "30 Dec 2026"
const createEventPrice = "250"
const createEventTotalSeats = "100"
const createEventImageURL = "https://postmode.org/death-stranding-2-trailer-explained/"


//TODO:
//POSITIVE TC - Booking the last ticket in an event
//NEGATIVE TC - Booking an event that is Sold Out

https://github.com/SaktiNash23/PlaywrightAutomation-EventHubs.git


test.beforeAll(async ()=>
{
    //Steps to retrieve login token
    //1. Create a request context
    //2. Send a POST request to the login API endpoint
    //3. Retrieve the response body in JSON format
    //4. Extract the token from the response body and store it in a global variable

    const apiContext = await request.newContext()
    const loginResponse = await apiContext.post("https://api.eventhub.rahulshettyacademy.com/api/auth/login", {data: loginPayload})
    expect(loginResponse.ok()).toBeTruthy()//Check if the login API request was successful
    const loginResponseResponseBody = await loginResponse.json()
    const loginToken = await loginResponseResponseBody.token
    loginToken_global = loginToken
    
});


test("[POSITIVE TC] - EventHubs Booking Flow", async ({page})=>
{
    test.setTimeout(10 * 1000)

    await page.addInitScript(value => 
    {
        window.localStorage.setItem('eventhub_token', value)//Set the login token in browser's local storage (via Key Value pair)

    }, loginToken_global);

    await page.goto("https://eventhub.rahulshettyacademy.com/")
    await expect(page.locator("div h1")).toContainText("Discover & Book", {timeout: 10 * 1000});
    await page.locator("#book-now-btn").last().click()//Click "Book Now" button for the last event
    await expect(page.locator("div h1")).toContainText("World Tech Summit", {timeout: 10 * 1000});

    //Validate event details
    await expect(page.locator("div p.text-sm").nth(0)).toContainText(bookingEventDate)//Date
    await expect(page.locator("div p.text-sm").nth(1)).toContainText(bookingEventTime)//Time
    await expect(page.locator("div p.text-sm").nth(2)).toContainText(bookingEventVenue)//Venue
    await expect(page.locator("div p.text-sm").nth(3)).toContainText(bookingEventCity)//City
    await expect(page.locator("div p.text-sm").nth(4)).toContainText("/ " + bookingEventAvailableSeats + " seats")//Available Seats
    await expect(page.locator("div p.text-sm").nth(5)).toContainText("$" + bookingEventPricePerTicket.toLocaleString())//Price Per Ticket

    //Select number of tickets and confirm booking
    let ticketCount = 1
    while(ticketCount < ticketCount_global)
    {
        await page.getByRole('button', { name: '+' }).click()
        ticketCount++
    }
    console.log("Number of tickets selected: " + ticketCount)

    //Calculate total price based on number of tickets selected
    const totalPrice = ticketCount * bookingEventPricePerTicket
    const totalPriceString = "$" + totalPrice.toLocaleString()

    await page.locator("#customerName").fill("Sativel Nathan")
    await page.locator("#customer-email").fill("sativel@hotmail.com")
    await page.locator("#phone").fill("+1234567890")
    await expect(page.locator(".text-indigo-700").last()).toContainText(totalPriceString)
    await page.locator("#confirm-booking").click()

    //Verify booking success message
    await expect(page.locator("div h3").first()).toContainText("Booking Confirmed!", {timeout: 10 * 1000});
    const bookingReference = await page.locator(".booking-ref").textContent();
    console.log("Booking Reference: " + bookingReference);
    await expect(page.locator(".booking-ref")).toContainText(bookingReference, {timeout: 10 * 1000});

});

test("[POSITIVE TC] - EventHubs Membership Registration", async ({page})=>
{
    test.setTimeout(50 * 1000)

    await page.goto("https://m.kuku.lu/en.php")//InstAddr dummy mailbox

     // 1. Script hits the Cloudflare wall and pauses execution
    console.log('Waiting for manual CAPTCHA verification...');
    await page.pause();

    await page.locator("div.mn-topnav-icon").first().click()//Click on the hamburger menu
    await page.locator("text='Account'").click()
    await page.locator("#link_loginform").click()
    await page.locator("#user_number").fill(instAddrEmail)
    await page.locator("#user_password").fill(instAddrPassword)
    await page.locator("a[href='javascript:checkLogin();']").click()
    await page.locator("#area-confirm-dialog-button-ok").click()

    await page.locator("#link_addMailAddrByOnetime").click()
    const tempEmail = await page.locator("div.noticebox u b").first().textContent()
    console.log("Temp Email: " + tempEmail)

    await page.goto("https://eventhub.rahulshettyacademy.com/login")
    await page.locator("a[href='/register']").click()
    await page.locator("#register-email").fill(tempEmail)
    await page.locator("#register-password").fill(password)
    await page.getByPlaceholder("Repeat your password").fill(password)
    await page.locator("#register-btn").click()
    await expect(page.locator("#user-email-display")).toContainText(tempEmail)//If registration successful, the email should be displayed in the top right corner of the page

});

test("[POSTIVE TC] - Create New Event", async ({page})=>
{
    test.setTimeout(10 * 1000)

    await page.addInitScript(value => 
    {
        window.localStorage.setItem('eventhub_token', value)//Set the login token in browser's local storage (via Key Value pair)

    }, loginToken_global);

    await page.goto("https://eventhub.rahulshettyacademy.com/")

    await page.locator("#nav-events").click()
    await page.getByRole("button", {name: "Add New Event"}).click()
    await page.locator("#event-title-input").fill(createEventTitle)
    await page.getByPlaceholder("Describe the event…").fill(createEventDescription)
    await page.getByRole("combobox").selectOption({value: createEventCategory})
    await page.locator("#city").fill(createEventCity)
    await page.locator("#venue").fill(createEventVenue)
    await page.locator("#event-date-\\&-time").fill(createEventDateTime)
    await page.locator("#price-\\(\\$\\)").fill(createEventPrice)
    await page.locator("#total-seats").fill(createEventTotalSeats)
    await page.locator("#image-url-\\(optional\\)").fill(createEventImageURL)
    await page.getByRole("button", {name: "+ Add Event"}).click()

    await expect(page.locator(".text-sm.font-medium.flex-1.leading-snug")).toContainText("Event created!", {timeout: 10 * 1000});
    await expect(page.locator("#event-table-row").last().locator("td.px-4").first()).toContainText(createEventTitle)
    await expect(page.locator("#event-table-row").last().locator("td.px-4").nth(1)).toContainText(createEventCategory)
    await expect(page.locator("#event-table-row").last().locator("td.px-4").nth(2)).toContainText(createEventCity)
    await expect(page.locator("#event-table-row").last().locator("td.px-4").nth(3)).toContainText(createEventDate)

});


test("[NEGATIVE TC] - EventHubs Login - Invalid Email & Password", async ({page})=>
{
    test.setTimeout(10 * 1000)
    
    await page.goto("https://eventhub.rahulshettyacademy.com/login")
    await expect(page.locator("div h2").last()).toContainText("The #1 QA Practice Hubfor Automation Engineers", {timeout: 10 * 1000});

    await page.locator("#email").fill("hydeneo@hotmail.com")
    await page.locator("#password").fill("Newpassword1!")
    await page.locator("#login-btn").click()
    await expect(page.locator(".text-sm.font-medium.flex-1.leading-snug")).toContainText("Invalid email or password", {timeout: 10 * 1000});

    await page.locator("button[aria-label='Dismiss']").click()//Dismiss the error message

    await page.locator("#email").fill("")
    await page.locator("#password").fill("Newpassword1!")
    await page.locator("#login-btn").click()
    await expect(page.locator("p.mt-1.text-xs.text-red-600")).toContainText("Enter a valid email");

});

test("[NEGATIVE TC] - EventHubs Booking Flow - Mandatory validation for Email, Name, Phone Number", async ({page})=>
{
    test.setTimeout(15 * 1000)

    await page.goto("https://eventhub.rahulshettyacademy.com/login")
    await expect(page.locator("div h2").last()).toContainText("The #1 QA Practice Hubfor Automation Engineers", {timeout: 10 * 1000});
    await page.locator("#email").fill("sativel@hotmail.com")
    await page.locator("#password").fill("Newpassword1!")
    await page.locator("#login-btn").click()
    await expect(page.locator("div h1")).toContainText("Discover & Book", {timeout: 10 * 1000});

    await page.locator("#book-now-btn").last().click()
    await expect(page.getByText("World Tech Summit")).toBeVisible({timeout: 10 * 1000});
    
    //Empty Name
    await page.locator("#customerName").fill("")
    await page.locator("#customer-email").fill("sativel@hotmail.com")
    await page.locator("#phone").fill("12345678901")
    await page.locator("#confirm-booking").click()
    await expect(page.locator("p.text-xs.text-red-600")).toContainText("Name must be at least 2 chars", {timeout: 10 * 1000});

    //Empty Email
    await page.locator("#customerName").fill("Sativel Nathan")
    await page.locator("#customer-email").fill("")
    await page.locator("#phone").fill("12345678901")
    await page.locator("#confirm-booking").click()
    await expect(page.locator("p.text-xs.text-red-600")).toContainText("Enter a valid email", {timeout: 10 * 1000});

    //Empty Phone Number
    await page.locator("#customerName").fill("Sativel Nathan")
    await page.locator("#customer-email").fill("sativel@hotmail.com")
    await page.locator("#phone").fill("")
    await page.locator("#confirm-booking").click()
    await expect(page.locator("p.text-xs.text-red-600")).toContainText("Enter a valid 10-digit phone", {timeout: 10 * 1000});
    
});