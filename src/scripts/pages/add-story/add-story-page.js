import AddStoryView from './add-story-view';
import AddStoryPresenter from './add-story-presenter';

export default class AddStoryPage {
  #view;
  #presenter;

  constructor() {
    this.#view = new AddStoryView();
  }

  async render() {
    return this.#view.getHtml();
  }

  async afterRender() {
    this.#presenter = new AddStoryPresenter(this.#view);
    this.#presenter.init();
  }

  destroy() {
    if (this.#presenter) {
      this.#presenter.destroy();
    }
  }
}
