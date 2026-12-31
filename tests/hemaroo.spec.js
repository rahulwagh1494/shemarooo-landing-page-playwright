
import { test, expect } from '@playwright/test';
import { LandingPage } from './pages/landingPage.js';

test.describe('Shemaroo Hot Movies - Landing Page', () => {

  let landingPage;

  
test.beforeEach(async ({ page }) => {
  landingPage = new LandingPage(page);

  await landingPage.open();

  // Wait only until the page DOM is loaded
  await page.waitForLoadState('domcontentloaded');

  // Wait for the mobile field to become visible
  await expect(
    landingPage.getMobileInput()
  ).toBeVisible();
});


  test('TC01 - Verify landing page URL', async ({ page }) => {
    await expect(page).toHaveURL(
      /d1f7nxky0dzhxs\.cloudfront\.net\/hot-movies-01/
    );

    console.log('Current URL:', page.url());
  });

  test('TC02 - Verify page title', async ({ page }) => {
    const title = await landingPage.getTitle();

    console.log('Page title:', title);
    expect(title.length).toBeGreaterThan(0);
  });

 
test('TC03 - Inspect input field details', async () => {
  const inputs = await landingPage.getInputs();

  console.log(
    'Detailed input information:',
    JSON.stringify(inputs, null, 2)
  );

  expect(inputs.length).toBeGreaterThan(0);
});


  test('TC04 - Discover all buttons', async () => {
    const buttons = await landingPage.getButtons();

    console.log('Buttons:', JSON.stringify(buttons, null, 2));
  });

  test('TC05 - Discover all links', async () => {
    const links = await landingPage.getLinks();

    console.log('Links:', JSON.stringify(links, null, 2));
  });

  test('TC06 - Inspect images', async () => {
    const images = await landingPage.getImages();

    console.log('Images:', JSON.stringify(images, null, 2));

    const brokenImages = images.filter(
      image => image.src && !image.loaded
    );

    console.log('Images not loaded:', brokenImages);
  });

  test('TC07 - Verify responsive layout', async ({ page }) => {
    const viewports = [
      { name: 'Mobile', width: 375, height: 812 },
      { name: 'Tablet', width: 768, height: 1024 },
      { name: 'Desktop', width: 1366, height: 768 }
    ];

    for (const viewport of viewports) {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height
      });

      await expect(landingPage.body).toBeVisible();

      console.log(
        `${viewport.name}: ${viewport.width}x${viewport.height}`
      );
    }
  });

  test('TC08 - Check JavaScript runtime errors', async ({ page }) => {
    const errors = [];

    page.on('pageerror', error => {
      errors.push(error.message);
    });

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);

    console.log('JavaScript errors:', errors);

    expect(errors).toEqual([]);
  });

  test('TC09 - Check failed network requests', async ({ page }) => {
    const failedRequests = [];

    page.on('requestfailed', request => {
      failedRequests.push({
        url: request.url(),
        error: request.failure()?.errorText
      });
    });

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);

    console.log(
      'Failed requests:',
      JSON.stringify(failedRequests, null, 2)
    );
  });


test('TC10 - Verify mobile field is visible', async () => {
  const mobileInput = landingPage.getMobileInput();

  await expect(mobileInput).toBeVisible();
});

test('TC11 - Verify mobile field accepts 10 digits', async () => {
   const mobileNumber = '9876543210';

  const mobileInput = landingPage.getMobileInput();

  await expect(mobileInput).toBeVisible();

  await mobileInput.fill(mobileNumber);

  await landingPage.page.waitForTimeout(1500);

  const actualValue = await mobileInput.inputValue();

  expect(actualValue).toBe(mobileNumber);

});

test('TC12 - Verify mobile field max length', async () => {
  const mobileNumber = '987654321012';

  await landingPage.enterMobileNumber(mobileNumber);

  const actualValue = await landingPage.getMobileInputValue();

  expect(actualValue.length).toBeLessThanOrEqual(10);
});

test('TC13 - Verify mobile field with alphabetic input', async () => {
   const mobileInput = landingPage.getMobileInput();

  await mobileInput.fill('abcdefghij');

  const actualValue = await mobileInput.inputValue();

  console.log('Actual mobile input:', actualValue);

  expect(actualValue).not.toBe('abcdefghij');
  
});

test('TC14 - Verify mobile field with empty input', async () => {
  const mobileInput = landingPage.getMobileInput();

  await mobileInput.fill('');

  expect(await mobileInput.inputValue()).toBe('');
});


test('TC15 - Verify Subscribe Now and OTP screen', async () => {
  const mobileInput = landingPage.getMobileInput();

  await expect(mobileInput).toBeVisible();

  await mobileInput.fill('9773124126');

  await expect(
    landingPage.getSubscribeNowLink()
  ).toBeVisible();

  await landingPage.clickSubscribeNow();

  const otpInputs = landingPage.getOtpInputs();

  await expect(otpInputs.first()).toBeVisible();

  console.log(
    'Visible OTP fields:',
    await otpInputs.count()
  );
});

//TC16 – OTP field count and visibility


test('TC16 - Verify OTP input fields', async () => {
  await openOtpScreenWithMock(landingPage, '9773124126');

  const otpInputs = landingPage.getOtpInputs();

  await expect(otpInputs).toHaveCount(6);

  for (let i = 0; i < 6; i++) {
    await expect(otpInputs.nth(i)).toBeVisible();
    await expect(otpInputs.nth(i)).toHaveAttribute(
      'maxlength',
      '1'
    );
  }

  console.log('TC16 Passed: Six OTP fields are visible.');
});

//added helper function to open otp screen and enter mobile number 



async function openOtpScreen(landingPage, mobileNumber) {
  if (!mobileNumber) {
    throw new Error('Mobile number was not provided');
  }

  const page = landingPage.page;

  await landingPage.getMobileInput().fill(mobileNumber);

  const responsePromise = page.waitForResponse(
    response =>
      response.url().includes('/api/ott/mobile-otp/send') &&
      response.request().method() === 'POST',
    { timeout: 15000 }
  ).catch(() => null);

  await landingPage.clickSubscribeNow();

  const response = await responsePromise;

  if (!response) {
    console.log('OTP API response not received.');
    console.log('OTP may be blocked, rate-limited, or the request may not have fired.');
    return false;
  }

  const responseBody = await response.json();

  console.log('OTP API status:', response.status());
  console.log('OTP API response:', responseBody);

  if (!response.ok()) {
    console.log('OTP generation failed:', responseBody);
    return false;
  }

  await expect(
    landingPage.getOtpInputs().first()
  ).toBeVisible({ timeout: 10000 });

  return true;
}


// ADD NEW HELPER BELOW THIS LINE

async function openOtpScreenWithMock(landingPage, mobileNumber) {
  const page = landingPage.page;

  await page.route('**/api/ott/mobile-otp/send', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        ok: true,
        message: 'Please verify OTP sent to your registered id.'
      })
    });
  });

  await landingPage.getMobileInput().fill(mobileNumber);
  await landingPage.clickSubscribeNow();

  await expect(
    landingPage.getOtpInputs().first()
  ).toBeVisible({ timeout: 10000 });
}

//TC17 – Six-digit OTP entry

test('TC17 - Verify six digit OTP input', async () => {
  await openOtpScreenWithMock(landingPage, '9773124126');

  const otpInputs = landingPage.getOtpInputs();

  await expect(otpInputs).toHaveCount(6);

  const testOtp = '123456';

  await landingPage.enterOtp(testOtp);

  const actualOtp = await landingPage.getOtpValues();

  expect(actualOtp.join('')).toBe(testOtp);

  console.log('TC17 Passed: Six-digit OTP entered correctly.');
});

//OTP verification button and error-message locator from the  page

test('TC18 - Inspect OTP verification controls', async () => {
  await openOtpScreen(landingPage, '9773124126');

  const buttons = await landingPage.page.locator(
    'button, a, [role="button"]'
  ).evaluateAll(elements =>
    elements.map(element => ({
      text: element.innerText.trim(),
      role: element.getAttribute('role'),
      visible: element.getClientRects().length > 0
    }))
  );

  console.log('OTP screen controls:', buttons);
});

//TC19 – Verify invalid OTP handling

test('TC19 - Inspect OTP validation elements', async () => {
  await openOtpScreen(landingPage, '9773124126');

  const otpDetails = await landingPage.page
    .locator('input')
    .evaluateAll(inputs =>
      inputs.map(input => ({
        type: input.type,
        maxLength: input.maxLength,
        value: input.value,
        placeholder: input.placeholder,
        visible: input.getClientRects().length > 0
      }))
    );

  const visibleText = await landingPage.page
    .locator('body')
    .innerText();

  console.log('OTP details:', otpDetails);
  console.log('Visible page text:', visibleText);
});
//TC20 – Verify OTP resend functionality

test('TC20 - Verify Resend OTP functionality', async () => {
  await openOtpScreen(landingPage, '9773124126');

  const resendOtp = landingPage.page.getByRole('link', {
    name: 'Resend OTP'
  });

  await expect(resendOtp).toBeVisible();

  // Capture OTP-related network requests
  const otpRequests = [];

  landingPage.page.on('request', request => {
    if (/otp/i.test(request.url())) {
      otpRequests.push(request.url());
    }
  });

  await resendOtp.click();

  await landingPage.page.waitForTimeout(2000);

  console.log('OTP-related requests:', otpRequests);

  await expect(resendOtp).toBeVisible();
});

// TC21 - Verify with api response for OTP resend functionality

  

test('TC21 - Verify Resend OTP limit toast', async () => {
  await openOtpScreen(landingPage, '9773124126');

  const resendOtp = landingPage.page.getByRole('link', {
    name: 'Resend OTP'
  });

  await expect(resendOtp).toBeVisible();

  const otpResponsePromise = landingPage.page.waitForResponse(
    response =>
      response.url().includes('/api/ott/mobile-otp/send') &&
      response.request().method() === 'POST'
  );

  await resendOtp.click();

  const otpResponse = await otpResponsePromise;

  console.log('OTP API status:', otpResponse.status());

  const toast = landingPage.page.getByRole('alert');

  // Verify toast appears
  await expect(toast).toContainText(/limit exceeded/i);

  console.log('Limit exceeded toast displayed');

  // Verify toast disappears automatically
  await expect(toast).toBeHidden({ timeout: 10000 });

  console.log('Toast disappeared automatically');

  expect(otpResponse.status()).toBe(400);
});

//TC22 tc TC24- selectors for plan options and pay now button


test('TC22 - Verify plan options are displayed', async () => {
  await expect(
    landingPage.page.getByText('1 Year', { exact: true })
  ).toBeVisible();

  await expect(
    landingPage.page.getByText('3 months', { exact: true })
  ).toBeVisible();
});

test('TC23 - Verify 1 Year plan price', async () => {
  await expect(
    landingPage.page.getByText('₹ 449', { exact: true })
  ).toBeVisible();
});

test('TC24 - Verify 3 Months plan price', async () => {
  await expect(
    landingPage.page.getByText('₹ 299', { exact: true })
  ).toBeVisible();
});

//TC25 – Verify subscription plan selection


test('TC25 - Inspect subscription plan selection', async () => {
  const annualPlan = landingPage.page.getByText(
    '1 Year',
    { exact: true }
  );

  await expect(annualPlan).toBeVisible();

  console.log(
    'Before selection:',
    await annualPlan.evaluate(element =>
      element.parentElement.outerHTML
    )
  );
  await annualPlan.click();

  await landingPage.page.waitForTimeout(500);

  console.log(
    'After selection:',
    await annualPlan.evaluate(element =>
      element.parentElement.outerHTML
    )
  );
});
// TC26 – Inspect the full plan card


test('TC26 - Inspect full subscription plan card state', async () => {
  const annualPlan = landingPage.page.getByText(
    '1 Year',
    { exact: true }
  );

  const planCard = annualPlan.locator('..').locator('..');

  console.log(
    'Before selection:',
    await planCard.evaluate(element => element.outerHTML)
  );

  await annualPlan.click();

  console.log(
    'After selection:',
    await planCard.evaluate(element => element.outerHTML)
  );
});

// TC27 – Verify  plan  container

test('TC27 - Inspect complete plan container', async () => {
  const annualPlan = landingPage.page.getByText(
    '1 Year',
    { exact: true }
  );

  const planContainer = annualPlan.locator(
    'xpath=ancestor::*[contains(@class,"pl_")]'
  ).last();

  console.log(
    'Before selection:',
    await planContainer.evaluate(el => el.outerHTML)
  );

  await annualPlan.click();

  console.log(
    'After selection:',
    await planContainer.evaluate(el => el.outerHTML)
  );
});

//TC28 – Select 3 Months plan

test('TC28 - Inspect 3 Months plan selection', async () => {
  const threeMonthPlan = landingPage.page.getByText(
    '3 months',
    { exact: true }
  );

  await expect(threeMonthPlan).toBeVisible();

  console.log(
    'Before selection:',
    await threeMonthPlan.evaluate(el =>
      el.parentElement.parentElement.outerHTML
    )
  );

  await threeMonthPlan.click();

  console.log(
    'After selection:',
    await threeMonthPlan.evaluate(el =>
      el.parentElement.parentElement.outerHTML
    )
  );
});
//TC29 – Inspect both plan cards and their parent structure


test('TC29 - Inspect subscription plan selection structure', async () => {
  const plans = ['1 Year', '3 months'];

  for (const planName of plans) {
    const plan = landingPage.page.getByText(
      planName,
      { exact: true }
    );

    console.log(`\n--- ${planName} ---`);

    console.log(
      await plan.evaluate(el => {
        let current = el;
        const structure = [];

        for (let i = 0; i < 5 && current; i++) {
          structure.push({
            tag: current.tagName,
            className: current.className,
            role: current.getAttribute('role'),
            ariaSelected: current.getAttribute('aria-selected'),
            ariaChecked: current.getAttribute('aria-checked'),
            html: current.outerHTML.slice(0, 1000)
          });

          current = current.parentElement;
        }

        return structure;
      })
    );
  }
});
// TC30 – Verify 3 Months plan selection

test('TC30 - Verify 3 Months plan selection', async () => {
  const annualPlan = landingPage.page.locator('#plan_info_0');
  const threeMonthPlan = landingPage.page.locator('#plan_info_1');

  // Select 3 Months plan
  await threeMonthPlan.click();

  // Verify selected state
  await expect(threeMonthPlan).toHaveClass(/pl_selection/);

  // Verify 1 Year plan is unselected
  await expect(annualPlan).not.toHaveClass(/pl_selection/);

  // Verify tick indicators
  await expect(
    landingPage.page.locator('#tick_mark_1')
  ).toBeVisible();

  await expect(
    landingPage.page.locator('#tick_mark_0')
  ).toBeHidden();
});

//TC31 – Verify switching between subscription plans


test('TC31 - Verify switching between subscription plans', async () => {
  const annualPlan = landingPage.page.locator('#plan_info_0');
  const threeMonthPlan = landingPage.page.locator('#plan_info_1');

  // Select 3 Months first
  await threeMonthPlan.click();
  await expect(threeMonthPlan).toHaveClass(/pl_selection/);

  // Switch back to 1 Year
  await annualPlan.click();

  // Verify 1 Year is selected
  await expect(annualPlan).toHaveClass(/pl_selection/);

  // Verify 3 Months is unselected
  await expect(threeMonthPlan).not.toHaveClass(/pl_selection/);

  // Verify tick indicators
  await expect(
    landingPage.page.locator('#tick_mark_0')
  ).toBeVisible();

  await expect(
    landingPage.page.locator('#tick_mark_1')
  ).toBeHidden();
});

// TC32 – 36 Mobile number field visibility, input validation, OTP screen, subscription plan selection, and Pay Now button functionality


test('TC32 - Verify mobile number field visibility', async () => {
  await expect(landingPage.getMobileInput()).toBeVisible();
});

test('TC33 - Verify valid 10-digit mobile number', async () => {
  const mobileInput = landingPage.getMobileInput();

  await mobileInput.fill('9876543210');

  await expect(mobileInput).toHaveValue('9876543210');
});

test('TC34 - Verify mobile number maximum length', async () => {
  const mobileInput = landingPage.getMobileInput();

  await mobileInput.fill('98765432101234');

  await expect(mobileInput).toHaveValue('9876543210');
});

test('TC35 - Verify alphabetic characters are rejected', async () => {
  const mobileInput = landingPage.getMobileInput();

  await mobileInput.fill('abcdefghij');

  const actualValue = await mobileInput.inputValue();

  expect(actualValue).not.toMatch(/[a-zA-Z]/);
});

test('TC36 - Verify Subscribe Now with empty mobile number', async () => {
  const mobileInput = landingPage.getMobileInput();

  await mobileInput.clear();

  await landingPage.clickSubscribeNow();

  await expect(mobileInput).toBeVisible();
});

//TC 37 - Verify OTP screen opens with test mobile number



test('TC37 - Inspect OTP submission response', async () => {
  const otpOpened = await openOtpScreen(
    landingPage,
    '0000000066'
  );

  expect(otpOpened).toBe(true);

  await landingPage.enterOtp('111111');

  await expect.poll(async () => {
    return await landingPage.getOtpValues();
  }).toEqual(['1', '1', '1', '1', '1', '1']);

  console.log('OTP entered successfully');

  const payNow = landingPage.getPayNow();

  await expect(payNow).toBeVisible();

  console.log('Pay Now link is visible');

  // Inspect link properties without clicking
  console.log(
    'Pay Now details:',
    await payNow.evaluate(element => ({
      href: element.getAttribute('href'),
      text: element.innerText,
      className: element.className
    }))
  );
});
//TC38 – Inspect OTP submission response

test('TC38 - Inspect OTP submission response', async () => {
  const otpOpened = await openOtpScreen(
    landingPage,
    '0000000066'
  );

  expect(otpOpened).toBe(true);

  await landingPage.enterOtp('111111');

  await expect.poll(async () => {
    return await landingPage.getOtpValues();
  }).toEqual(['1', '1', '1', '1', '1', '1']);

  console.log('OTP entered successfully');

  const payNow = landingPage.getPayNow();

  await expect(payNow).toBeVisible();

  console.log('Pay Now link is visible');

  // Inspect link properties without clicking
  console.log(
    'Pay Now details:',
    await payNow.evaluate(element => ({
      href: element.getAttribute('href'),
      text: element.innerText,
      className: element.className
    }))
  );
});
//  TC39 – Inspect Pay Now click behaviour

test('TC39 - Inspect Pay Now click behaviour', async () => {
  const otpOpened = await openOtpScreen(
    landingPage,
    '0000000066'
  );

  expect(otpOpened).toBe(true);

  await landingPage.enterOtp('111111');

  const page = landingPage.page;
  const payNow = landingPage.getPayNow();

  await expect(payNow).toBeVisible();

  const apiRequests = [];

  page.on('request', request => {
    if (
      request.isNavigationRequest() ||
      request.url().includes('/api/')
    ) {
      apiRequests.push({
        method: request.method(),
        url: request.url()
      });
    }
  });

  await payNow.click();

  await page.waitForTimeout(3000);

  console.log('Current URL:', page.url());
  console.log('Captured requests:', apiRequests);
});
//  TC40 – Validate OTP verification API response


test('TC40 - Verify OTP API and registered user response', async () => {
  const otpOpened = await openOtpScreen(
    landingPage,
    '0000000066'
  );

  expect(otpOpened).toBe(true);

  await landingPage.enterOtp('111111');

  const page = landingPage.page;

  const verifyResponsePromise = page.waitForResponse(
    response =>
      response.url().includes('/api/ott/mobile-otp/verify') &&
      response.request().method() === 'POST'
  );

  await landingPage.getPayNow().click();

  const verifyResponse = await verifyResponsePromise;
  const responseBody = await verifyResponse.json();

  // API validation
  expect(verifyResponse.status()).toBe(200);
  expect(responseBody.ok).toBe(true);

  // Registered user validation
  expect(responseBody.first_time_user).toBe(false);
  expect(responseBody.user_status).toBe('Registered');

  console.log('OTP verification successful');
  console.log('User status:', responseBody.user_status);
  console.log('First time user:', responseBody.first_time_user);
});

//this teast cases for fresh user along with page funcationlities 


// follwoing test cases will be for registered user with valid mobile number and otp verification and subscription plan selection and pay now button functionality

//TC41 invalid OTP verification and error message validation
 
test('TC41 - Verify invalid OTP validation', async () => {
   const otpOpened = await openOtpScreen(
    landingPage,
    '0000000066'
  );

  test.skip(
    !otpOpened,
    'OTP generation unavailable or rate-limited'
  );


  // Enter incorrect OTP
  await landingPage.enterOtp('123456');

  const page = landingPage.page;

  const verifyResponsePromise = page.waitForResponse(
    response =>
      response.url().includes('/api/ott/mobile-otp/verify') &&
      response.request().method() === 'POST'
  );

  await landingPage.getPayNow().click();

  const verifyResponse = await verifyResponsePromise;
  const responseBody = await verifyResponse.json();

  // Validate backend rejection
  expect(verifyResponse.status()).toBe(400);
  expect(responseBody.error).toBe(
    'Invalid OTP. Please try again.'
  );

  // Validate UI error message
  await expect(
    page.getByText('Invalid OTP. Please try again.', {
      exact: true
    })
  ).toBeVisible();

  // User should remain on OTP screen
  await expect(
    landingPage.getOtpInputs().first()
  ).toBeVisible();

  console.log('TC41 Passed: Invalid OTP rejected successfully');
});

//TC42 – OTP field validation

test('TC42 - Verify OTP input field validation', async () => {
  await openOtpScreenWithMock(landingPage, '9773124126');

  const otpInputs = landingPage.getOtpInputs();

  // Verify exactly six OTP fields
  await expect(otpInputs).toHaveCount(6);

  // Verify all fields are visible and accept one character
  for (let i = 0; i < 6; i++) {
    await expect(otpInputs.nth(i)).toBeVisible();

    await expect(otpInputs.nth(i)).toHaveAttribute(
      'maxlength',
      '1'
    );
  }

  // Verify single-character restriction
  await otpInputs.first().fill('12');

  await expect(otpInputs.first()).toHaveValue('1');

  console.log('TC42 Passed: OTP input validation successful');
});


});
