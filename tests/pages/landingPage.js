
export class LandingPage {
  constructor(page) {
    this.page = page;

    this.body = page.locator('body');
    this.inputs = page.locator('input, textarea, select');
    this.buttons = page.locator('button');
    this.links = page.locator('a');
    this.images = page.locator('img');
  }

  async open() {
    await this.page.goto('/hot-movies-01', {
      waitUntil: 'domcontentloaded'
    });
  }

  async getTitle() {
    return await this.page.title();
  }

  
async getInputs() {
  return await this.inputs.evaluateAll(elements =>
    elements.map((element, index) => ({
      index,
      type: element.type,
      maxLength: element.maxLength,
      placeholder: element.getAttribute('placeholder'),
      ariaLabel: element.getAttribute('aria-label'),
      inputMode: element.getAttribute('inputmode'),
      autocomplete: element.getAttribute('autocomplete'),
      value: element.value,
      visible: element.getClientRects().length > 0,
      parentText: element.parentElement?.innerText?.trim(),
      outerHTML: element.outerHTML
    }))
  );
}

getMobileInput() {
  return this.page.locator('input[maxlength="10"]').first();
}

async enterMobileNumber(mobileNumber) {
  await this.getMobileInput().fill(mobileNumber);
}

async getMobileInputValue() {
  return await this.getMobileInput().inputValue();
}


  async getButtons() {
    return await this.buttons.evaluateAll(elements =>
      elements.map(element => ({
        text: element.innerText.trim(),
        visible: element.getClientRects().length > 0,
        disabled: element.disabled
      }))
    );
  }

  async getLinks() {
    return await this.links.evaluateAll(elements =>
      elements.map(element => ({
        text: element.innerText.trim(),
        href: element.href
      }))
    );
  }

  async getImages() {
    return await this.images.evaluateAll(elements =>
      elements.map(element => ({
        src: element.currentSrc || element.src,
        alt: element.alt,
        loaded: element.complete && element.naturalWidth > 0
      }))
    );
  }

getSubscribeNowLink() {
  return this.page.getByRole('link', {
    name: 'Subscribe Now'
  });
}

getOtpInputs() {
  return this.page.locator('input[maxlength="1"]');
}

async clickSubscribeNow() {
  await this.getSubscribeNowLink().click();
}

async enterOtp(otp) {
  const otpInputs = this.getOtpInputs();

  for (let i = 0; i < otp.length; i++) {
    await otpInputs.nth(i).fill(otp[i]);
  }
}

async getOtpValues() {
  return await this.getOtpInputs().evaluateAll(inputs =>
    inputs.map(input => input.value)
  );
}

//addeing selectors

getPlanOptions() {
  return this.page.getByText(/1 Year|3 months/);
}

getSubscribeNow() {
  return this.page.getByRole('link', {
    name: 'Subscribe Now'
  });
}

getPayNow() {
  return this.page.getByRole('link', {
    name: 'Pay Now'
  });
}

}
