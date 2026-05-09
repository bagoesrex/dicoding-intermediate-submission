import RegisterView from './register-view';
import RegisterPresenter from './register-presenter';

export default class RegisterPage {
  #view;
  #presenter;

  constructor() {
    this.#view = new RegisterView();
  }

  async render() {
    return this.#view.getHtml();
  }

  async afterRender() {
    this.#presenter = new RegisterPresenter(this.#view);
    this.#presenter.init();
  }
}
