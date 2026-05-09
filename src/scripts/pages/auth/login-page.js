import LoginView from './login-view';
import LoginPresenter from './login-presenter';

export default class LoginPage {
  #view;
  #presenter;

  constructor() {
    this.#view = new LoginView();
  }

  async render() {
    return this.#view.getHtml();
  }

  async afterRender() {
    this.#presenter = new LoginPresenter(this.#view);
    this.#presenter.init();
  }
}
