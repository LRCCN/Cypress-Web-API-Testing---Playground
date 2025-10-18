describe('Cypress Playground', () => {
  beforeEach(() => {
    const now = new Date(Date.UTC(2024, 3, 15)) // The months starts from index 0, so 3 is April
    cy.clock(now)
    cy.visit ('https://cypress-playground.s3.eu-central-1.amazonaws.com/index.html')
  })
  // Check in a page the promotional banner is visible
  it('shows a promotional banner', () => {
    cy.get('#promotional-banner').should('be.visible')
  })

  it('clicks the Subscribe button and shows a success message', () => {
    cy.contains('button', 'Subscribe').click()

    cy.contains('#success', "You've been successfully subscribed to our newsletter.").should('be.visible')
    
  })

  it('types in a input which "signs" a form, then asserts it is signed', () => {
    cy.get('#signature-textarea').type('Luiz Neto')

    cy.contains('#signature', 'Luiz Neto').should('be.visible')
  })

  //Checking and unchecking checkboxes
  it('types in the signature field, checks the checkbox to see the preview, then unchecks it', () => {
    cy.get('#signature-textarea-with-checkbox').type('Luiz Neto')
    cy.get('#signature-checkbox').check()

    cy.contains('#signature-triggered-by-check', 'Luiz Neto').should('be.visible')

    cy.get('#signature-checkbox').uncheck()

    cy.contains('#signature-triggered-by-check', 'Luiz Neto').should('not.exist')

  })

  //Selecting radio-type inputs
  it('checks possible radios and asserts if it is "on or "off" ', () => {
    cy.contains('#on-off', 'ON').should('be.visible')

    cy.get('#off').check()

    cy.contains('#on-off', 'OFF').should('be.visible')
    cy.contains('#on-off', 'ON').should('not.exist')

    cy.get('#on').check()

    cy.contains('#on-off', 'ON').should('be.visible')
    cy.contains('#on-off', 'OFF').should('not.exist')
  })

  //Selecting options in dropdown fields
  it('selects a type via the dropdown field and asserts on the selection', () => {
    cy.contains ('p', "You haven't selected a type yet.").should('be.visible')

    cy.get('#selection-type').select ('VIP')

    cy.contains('#select-selection', 'VIP').should('be.visible')
  })

  //Selecting multiple options in select-type fields
  it('selects multiple fruits via the dropdown field and asserts on the selection', () => {
    cy.contains('p', "You haven't selected any fruit yet.").should('be.visible')

    cy.get('#fruit').select (['apple', 'banana', 'cherry'])

    cy.contains('p', "You've selected the following fruits: apple, banana, cherry").should('be.visible')
  })


  //Testing file upload
  it('uploads a file and asserts the correct file name appears as a paragraph', () => {
    cy.get('#file-upload').selectFile('cypress/fixtures/example.json')

    cy.contains('p', "The following file has been selected for upload: example.json").should('be.visible')
 })

 //Intercepting and waiting for network-level requests
  it('clicks a button and triggers a request', () => {
    cy.intercept('GET', 'https://jsonplaceholder.typicode.com/todos/1')
      .as('getTodo')
    
    cy.contains('button', 'Get TODO').click()
    cy.wait('@getTodo')
      .its('response.statusCode')
      .should('be.equal', 200)

    cy.contains('li', 'TODO ID: 1').should('be.visible')
    cy.contains('li', 'Title: delectus aut autem').should('be.visible')
    cy.contains('li', 'Completed: false').should('be.visible') 
    cy.contains('li', 'User ID: 1').should('be.visible') 
  })

  //Overriding the result of a network-level request
  it('Cliks a button and triggers a stubbed request', () => {
    const todo = require('../fixtures/todo')

    cy.intercept(
      'GET',
      'https://jsonplaceholder.typicode.com/todos/1',
      { fixture: 'todo' }
    ).as('getTodo')

    cy.contains('button', 'Get TODO').click()

    cy.wait('@getTodo')
      .its('response.statusCode')
      .should('be.equal', 200)
    
    cy.contains('li', `TODO ID: ${todo.id}`).should('be.visible')
    cy.contains('li', `Title: ${todo.title}`).should('be.visible')
    cy.contains('li', `Completed: ${todo.completed}`).should('be.visible') 
    cy.contains('li', `User ID: ${todo.userId}`).should('be.visible')
  })

  //Simulating an API failure
  it('clicks a button and simulates an API failure', () => {
     cy.intercept(
      'GET',
      'https://jsonplaceholder.typicode.com/todos/1',
      { statusCode: 500 }
      ).as('serverFailure')

      cy.contains('button', 'Get TODO').click()

      cy.wait('@serverFailure')
        .its('response.statusCode')
        .should('be.equal', 500)

      cy.contains('span', 'Oops, something went wrong. Refresh the page and try again.').should('be.visible')
    })

  //Simulating a network failure
  it('clicks a button and simulates a network failure', () => {
    cy.intercept(
      'GET',
      'https://jsonplaceholder.typicode.com/todos/1',
      { forceNetworkError: true }
    ).as('networkError')
    
    cy.contains('button', 'Get TODO').click()

    cy.wait('@networkError')

    cy.contains(
    'span', 'Oops, something went wrong. Check your internet connection, refresh the page, and try again.').should('be.visible')
  })

  //Creating a simple API test with Cypress
  it('makes an HTTP request and asserts on the returned status code', () => {
    cy.request('GET', 'https://jsonplaceholder.typicode.com/todos/1')
      .its('status')
      .should('be.equal', 200)
      })

  //Handling range-type inputs
  Cypress._.times(10, index => {
    it(`selects ', (index + 1) out of 10`, () => {
      cy.get('#level')
        .invoke('val', index + 1)
        .trigger('change')

      cy.contains('p', `You're on level: ${index + 1}`).should('be.visible')
    })
  })

  //Handling date-type inputs
  it('selects a date and asserts the correct data has been displayed', () => {
    cy.get('#date').type('2024-08-24').blur()
    
    cy.contains('p', "The date you've selected is: 2024-08-24").should('be.visible') 
  })

  //Protecting sensitive data with Cypress
  it('types a password based on a protected variable', () => {
    cy.get('#password').type(Cypress.env('password'))

    cy.get('#show-password-checkbox').check()

    cy.get('#password-input input[type="password"]').should('not.exist')
    cy.get('#password-input input[type="text"]')
      .should('have.value', Cypress.env('password'))
      .and('be.visible')

    cy.get('#show-password-checkbox').uncheck()

    cy.get('#password-input input[type="password"]').should('be.visible')
    cy.get('#password-input input[type="text"]').should('not.exist')
  })

  //How to NOT leak sensitive data in Cypress command logs
  it('types a password without leaking it in command logs', () => {
    cy.get('#password').type(Cypress.env('password'), { log: false })

    cy.get('#show-password-checkbox').check()

    cy.get('#password-input input[type="password"]').should('not.exist')
    cy.get('#password-input input[type="text"]')
      .should('have.value', Cypress.env('password'))
      .and('be.visible')

    cy.get('#show-password-checkbox').uncheck()

    cy.get('#password-input input[type="password"]').should('be.visible')
    cy.get('#password-input input[type="text"]').should('not.exist')
  })

  //Counting items with Cypress
  it('counts the number of animals in a list', () => {
    cy.get('ul#animals li').should('have.length', 5)
  })

  //Freezing 🧊 the browser clock ⌚ with Cypress(Image a scenario which works for today but tomorrow won't work)
  //BeforeEach must be edited to use cy.clock()
  //cy.clock only works when coded in front-end, if it is coded in back-end, it won't work 
  it('freezes the browser clock and asserts tje frozen date is displayed', () => {
    cy.contains('p', 'Current date: 2024-04-15').should('be.visible')  

  })

  //Using application-generated data as input for tests
  it('copies the code, types it, submits it, then asserts on the success message', () => {
    cy.get('#timestamp')
      .then(element => { 
        const code = element[0].innerText

        cy.get('#code').type(code)
        cy.contains('button', 'Submit').click()

        cy.contains("Congrats! You've entered the correct code.").should('be.visible')

        
      })
  })
    it('types an incorrect code and asserts on the error message', () => {
    cy.get('#code').type('1234567890')
    cy.contains('button', 'Submit').click()

    cy.contains("The provided code isn't correct. Please, try again.").should('be.visible')
  })

  //Testing file reading with Cypress
  it('downloads a file, reads it, and asserts on its content', () => {
    cy.contains('a', 'Download a text file').click()

    cy.readFile('cypress/downloads/example.txt').should ('be.equal', 'Hello, World!')
  })
})