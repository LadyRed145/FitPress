import { shiftDay } from '../../shared/dates.js';
export const control = id => cy.get(`[data-cy="${id}"]`);
export const saved = () => cy.window().its('localStorage').invoke('getItem', 'fitpress.plan.v1').then(raw => JSON.parse(raw || '[]'));
export const button = name => cy.contains('button', name);
export const exactButton = name => button(new RegExp(`^${name}$`));
// Mediodía local fijo: solo se simula Date, nunca temporizadores ni HTTP.
export const today = '2026-12-09';
export const tomorrow = shiftDay(today, 1);
const errors = [];
export function openView(view, action) {
  cy.get('.fp-view-sweep').then($old => {
    action();
    cy.get(`.fp-view-stage[data-view="${view}"]`).should('be.visible');
    cy.get('.fp-view-sweep').should($new => {
      expect($new[0]).not.to.equal($old[0]);
      expect($new.css('pointer-events')).to.equal('none');
      const win = $new[0].ownerDocument.defaultView;
      if (!win.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        expect(win.getComputedStyle($new[0], '::before').animationName).to.equal('fp-view-sweep');
        expect(win.getComputedStyle($new[0], '::before').animationDuration).to.equal('0.28s');
      } else {
        expect($new.css('display')).to.equal('none');
      }
    });
  });
}
export function nav(view) {
  openView(view, () => control(`${view}-nav`).click());
}
export function detail(id = 'strength-total') {
  cy.intercept('POST', '/graphql').as('detail');
  openView('detail', () => control(`detail-${id}`).click());
  cy.wait('@detail').then(({
    request,
    response
  }) => {
    expect(request.body.operationName).to.equal('WorkoutDetail');
    expect(request.body.variables.id).to.equal(id);
    expect(response.statusCode).to.equal(200);
    expect(response.body.data.workout.id).to.equal(id);
  });
  control('add-workout').should('exist');
}
export function register(id = 'strength-total', date = today) {
  detail(id);
  if (date !== today) {
    cy.get('.fp-date-trigger').click();
    control(`pick-date-${date}`).click();
  }
  cy.intercept('POST', '/api/plan').as('register');
  control('add-workout').click();
  cy.wait('@register').then(({
    request,
    response
  }) => {
    expect(request.body).to.deep.equal({
      id,
      date
    });
    expect(response.statusCode).to.equal(201);
    expect(response.body).to.include({
      id,
      date,
      completed: false
    });
  });
  control('add-workout').should('be.disabled').and('contain.text', 'En tu plan');
  saved().should(items => expect(items.find(item => item.id === id)).to.include({
    id,
    date,
    completed: false
  }));
}
export function complete(id) {
  cy.intercept('PATCH', `/api/plan/${id}`).as('complete');
  control(`complete-${id}`).check();
  cy.wait('@complete').then(({
    request,
    response
  }) => {
    expect(request.body.completed).to.equal(true);
    expect(response.statusCode).to.equal(200);
    expect(response.body).to.include({
      id,
      completed: true
    });
  });
  control(`complete-${id}`).should('be.checked').and('not.be.disabled');
  saved().should(items => expect(items.find(item => item.id === id)).to.include({
    completed: true,
    completedOn: today
  }));
}
export function bounds(selector) {
  cy.get(selector).should($nodes => {
    for (const element of $nodes) {
      const box = element.getBoundingClientRect();
      const doc = element.ownerDocument;
      const main = doc.querySelector('main').getBoundingClientRect();
      expect(box.width, selector).to.be.greaterThan(0);
      expect(box.left, `${selector} left`).to.be.at.least(main.left - 2);
      expect(box.right, `${selector} right`).to.be.at.most(Math.min(main.right, doc.documentElement.clientWidth) + 2);
    }
  });
}
export function stableLayout() {
  cy.get('.fp-view-stage').should($stage => {
    expect($stage[0].getAnimations().some(animation => animation.playState === 'running')).to.equal(false);
  });
  cy.document().should(doc => {
    expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth + 1);
    expect(doc.body.scrollWidth).to.be.at.most(doc.documentElement.clientWidth + 1);
  });
  bounds('.fp-view-stage');
}
export function capture(name) {
  stableLayout();
  cy.get('.fp-view-stage').then($stage => {
    for (const image of $stage.find('img')) {
      cy.wrap(image).scrollIntoView().should($img => {
        expect($img[0].complete).to.equal(true);
        expect($img[0].naturalWidth).to.be.greaterThan(0);
      });
    }
  });
  cy.scrollTo('top', {
    ensureScrollable: false
  });
  cy.screenshot(name, {
    capture: 'viewport'
  });
}
export function start() {
  cy.intercept('GET', '/api/workouts').as('catalog');
  cy.clock(new Date(`${today}T12:00:00`).getTime(), ['Date']);
  cy.on('window:before:load', win => {
    const originalError = win.console.error.bind(win.console);
    cy.stub(win.console, 'error').callsFake((...args) => {
      errors.push(args.map(String).join(' '));
      // Conservar la salida de consola; no ocultar errores.
      originalError(...args);
    });
  });
  cy.visit('/');
  cy.wait('@catalog').then(({
    response
  }) => {
    expect(response.statusCode).to.equal(200);
    expect(response.body).to.have.length(12);
    expect(new Set(response.body.map(item => item.id)).size).to.equal(12);
  });
}
beforeEach(() => {
  errors.length = 0;
});
afterEach(() => {
  cy.then(() => expect(errors, 'console.error de la aplicación').to.deep.equal([]));
});
