import SavedView from './saved-view';
import SavedPresenter from './saved-presenter';

export default class SavedPage {
  #view;
  #presenter;

  constructor() {
    this.#view = new SavedView();
  }

  async render() {
    return this.#view.getHtml();
  }

  async afterRender() {
    this.#presenter = new SavedPresenter(this.#view);
    await this.#presenter.init();
  }
}
