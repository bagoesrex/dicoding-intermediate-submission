import HomePage from '../pages/home/home-page';
import LoginPage from '../pages/auth/login-page';
import RegisterPage from '../pages/auth/register-page';
import AddStoryPage from '../pages/add-story/add-story-page';
import AboutPage from '../pages/about/about-index';
import SavedPage from '../pages/saved/saved-page';
import StoryDetailPage from '../pages/story-detail/story-detail-page';

const routes = {
  '/': new HomePage(),
  '/login': new LoginPage(),
  '/register': new RegisterPage(),
  '/add': new AddStoryPage(),
  '/about': new AboutPage(),
  '/saved': new SavedPage(),
  '/story/:id': new StoryDetailPage(),
};

export default routes;
