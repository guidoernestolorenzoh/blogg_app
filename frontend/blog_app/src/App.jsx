import {Route, Routes} from 'react-router-dom'
import AppLayout from './pages/AppLayout'
import Login from './components/Login'
import Home from './pages/Home/Home'
import Authors from './pages/Authors/Authors'
import About from './pages/About/About'
import ContactUs from './pages/ContactUs/ContactUs'
import ProtectedRoute from './components/ProtectedRoute'
import PostByTags from './pages/PostByTags/PostByTags'
import PostPage from './pages/PostPage/PostPage'
import { useTheme } from './store/useThemeStore'
import { useEffect } from 'react'
import AuthorProfile from './pages/Authors/AuthorProfile'
import { useAuthStore } from './store/useAuthStore'
import { Toast } from '@heroui/react'
import Page404 from './pages/404Page/Page404'
import ProfileInfo from './pages/ProfilePage/ProfileInfo'
import Blogs from './pages/Blogs/Blogs'
import CategoryPage from './pages/CategoryPage/CategoryPage'
import SearchPage from './pages/SearchPage/SearchPage'
import MyPosts from './pages/MyPosts/MyPosts'
import ForgotPassword from './components/ForgotPassword'
import ResetPassword from './pages/ResetPassword/ResetPassword'


function App() {  
  const { theme } = useTheme();
  const loadUser = useAuthStore((state) => state.loadUser);
  useEffect(() => { loadUser(); }, []);
    
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute('data-theme','dark');
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute('data-theme','light');
    }

    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <>
      <Toast.Provider placement="top end" />

      <Routes>
        {/* Auth Pages */}        
        <Route path='/login' element={<Login />} />
        {/* Forgot password Page */}        
        <Route path='/forgot-password' element={<ForgotPassword />} />
        {/* Reset password Page */}        
        <Route path='/reset-password/:token' element={<ResetPassword />} />
        {/* Main Pages navbar */}
        <Route path='/' element={<AppLayout />}>          
          <Route index element={<Home />}/>
          <Route path='/authors' element={<Authors />} />
          <Route path='/author/:id' element={<AuthorProfile />}/>
          <Route path='/about-us' element={<About />} />        
          <Route path='/contact-us' element={<ContactUs />} />
          <Route path='/tag/:tagName' element={<PostByTags/>}/>
          <Route path='/post/:id' element={<PostPage/>}/>
          <Route element={<ProtectedRoute />}>
            <Route path='/my-posts' element={<MyPosts />}/>
            <Route path='/my-profile/:id' element={<ProfileInfo />}/>
          </Route>
          <Route path='/blogs' element={<Blogs />} />
          <Route path='/category/:slug' element={<CategoryPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="*" element={<Page404/>}/>
        </Route>

      </Routes>
    </>
  )
}

export default App
