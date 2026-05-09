import HomeView from './home-view';
import HomePresenter from './home-presenter';

export default class HomePage {
  #view;
  #presenter;

  constructor() {
    this.#view = new HomeView();
  }

  async render() {
    return this.#view.getHtml();
  }

  async afterRender() {
    this.#presenter = new HomePresenter(this.#view);
    await this.#presenter.init();
  }

  destroy() {
    if (this.#presenter) {
      this.#presenter.destroy();
    }
  }
}
