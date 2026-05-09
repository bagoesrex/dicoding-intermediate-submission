import StoryDetailView from './story-detail-view';
import StoryDetailPresenter from './story-detail-presenter';
import { parseActivePathname } from '../../routes/url-parser';

export default class StoryDetailPage {
  #view;
  #presenter;

  constructor() {
    this.#view = new StoryDetailView();
  }

  async render() {
    return this.#view.getHtml();
  }

  async afterRender() {
    const { id } = parseActivePathname();
    if (!id) {
      this.#view.showError('ID cerita tidak ditemukan.');
      return;
    }
    this.#presenter = new StoryDetailPresenter(this.#view, id);
    await this.#presenter.init();
  }

  destroy() {
    if (this.#presenter) {
      this.#presenter.destroy();
    }
  }
}
