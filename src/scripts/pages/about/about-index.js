import AboutView from "./about-page";

export default class AboutPage {
  #view;

  constructor() {
    this.#view = new AboutView();
  }

  async render() {
    return this.#view.getHtml();
  }

  async afterRender() {}
}
