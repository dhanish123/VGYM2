
import React, { Suspense, lazy, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { useSelector } from 'react-redux';   //get data from the store.
import { selectCurrentUser, selectIsAuthenticated } from './store/slices/userSlice';
import { trackPageView } from './utils/analytics';

import './App.css';
import './styles/alignment.css';
import './styles/global.scss';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/dist/ReactToastify.css';

import Preloader from './Components/Loading/Preloader';
const ChatbotEnhanced = lazy(() => import('./Components/Chatbot/ChatbotEnhanced'));

const Home = lazy(() => import('./Components/Pages/Home'));  //lazy() :Comp loaded only when needed 
const Services = lazy(() => import('./Components/Services/Services')); //suspence:show loading spinner while comp loads.
const Details = lazy(() => import('./Components/Details/Details'));
const Coaches = lazy(() => import('./Components/Coaches/Coaches'));
const Offerbtn = lazy(() => import('./Components/Offerbtn/Offerbtn'));
const Login = lazy(() => import('./Components/Login/Login'));
const RegistrationForm = lazy(() => import('./Components/RegistrationForm/RegistrationForm'));
const ForgotPassword = lazy(() => import('./Components/ForgotPassword/ForgotPassword'));
const ResetPassword = lazy(() => import('./Components/ResetPassword/ResetPassword'));
const ShoppingCart = lazy(() => import('./Components/ShoppingCart/ShoppingCartPage'));
const Checkout = lazy(() => import('./Components/Checkout/Checkout'));
const ThankYou = lazy(() => import('./Components/ThankYou/ThankYou'));
const BookingCalendar = lazy(() => import('./Components/Calendar/BookingCalendar'));
const FileUpload = lazy(() => import('./Components/FileUpload/FileUpload'));
const AdvancedSearch = lazy(() => import('./Components/Search/AdvancedSearch'));
const QuizPage = lazy(() => import('./Components/Quiz/QuizPage'));
const AdminDashboard = lazy(() => import('./Components/Admin/AdminDashboard'));
const AccountPage = lazy(() => import('./Components/Account/AccountPage'));

const LoadingSpinner = () => <Preloader />;  //fallback / preloder : loading animation while content loads.
//LoadingSpinner =Used as a fallback during lazy loading.
const RouteErrorBoundary = ({ children }) => {
  const [hasError, setHasError] = useState(false);
  //Custom error boundary for routes. If any page crashes, it shows error msg & reload btn
  useEffect(() => {
    const handleError = (error) => {
      setHasError(true);
    };

    window.addEventListener('error', handleError);               //addEventListener → start listening for a specific event.
    return () => window.removeEventListener('error', handleError); // removeEventListener → stop listening for that event.
  }, []);

  if (hasError) {
    return (
      <div className="error-container">
        <h2>Page Error</h2>
        <p>Something went wrong loading this page.</p>
        <button
          className="btn btn-primary"
          onClick={() => window.location.reload()}
        >
          Reload Page
        </button>
      </div>
    );
  }       //children:inside the component. here <Home /> is the comp inside RouteErrorBoundary.

  return children;
};

const App = () => {
  const [initialLoading, setInitialLoading] = useState(true);  //show Preloader for first 2.5s
  const [currentPath, setCurrentPath] = useState('/');      //track current page for showing chatbot.
  const isAuthenticated = useSelector(selectIsAuthenticated);//check if user is logged in
  const currentUser = useSelector(selectCurrentUser);

  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false); //reloader is hidden and app content shows
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  if (initialLoading) {
    return <Preloader duration={2500} />;
  }

  const ProtectedRoute = ({ children }) => {  //ProtectedRoute → private pages (login required)
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }  //replace :don’t keep the old page in browser history., Back button click ചെയ്താലും → /dashboard-ലേക്ക് പോവില്ല, അത് history-ൽ ഇല്ല.
    return children;
  };

  const PublicRoute = ({ children }) => {//PublicRoute → public pages 
    if (isAuthenticated) {
      return <Navigate to="/" replace />;
    }
    return children;
  };

  const AdminRoute = ({ children }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    if (currentUser?.role !== 'ADMIN') {
      return <Navigate to="/" replace />;
    }
    return children;
  };

  return (
    <div className="App">
      <Router>   {/*AppContent : Handles all the routes.*/}
        <AppContent setCurrentPath={setCurrentPath} ProtectedRoute={ProtectedRoute} PublicRoute={PublicRoute} AdminRoute={AdminRoute} />
      </Router>

      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        style={{ zIndex: 9999 }}
      />

      <ConditionalChatbot pathname={currentPath} />
    </div>
  );
};

const AppContent = ({ setCurrentPath, ProtectedRoute, PublicRoute, AdminRoute }) => {
  const location = useLocation();  //hook give information about the current URL.

  useEffect(() => {
    setCurrentPath(location.pathname);
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search, setCurrentPath]);

  return (
    <Suspense fallback={<LoadingSpinner />}>    {/*fallback:loading animation while content loads*/}
      <Routes>
        <Route
          path="/login"
          element={
            <RouteErrorBoundary>
              <PublicRoute>
                <Login />
              </PublicRoute>
            </RouteErrorBoundary>
          }
        />

        <Route
          path="/register"
          element={
            <RouteErrorBoundary>
              <PublicRoute>
                <RegistrationForm />
              </PublicRoute>
            </RouteErrorBoundary>
          }
        />

        <Route
          path="/forgot-password"
          element={
            <RouteErrorBoundary>
              <PublicRoute>
                <ForgotPassword />
              </PublicRoute>
            </RouteErrorBoundary>
          }
        />

        <Route
          path="/reset-password"
          element={
            <RouteErrorBoundary>
              <PublicRoute>
                <ResetPassword />
              </PublicRoute>
            </RouteErrorBoundary>
          }
        />

        <Route
          path="/"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />
        <Route
          path="/home"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />
        <Route
          path="/offer"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <Offerbtn />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />
        <Route
          path="/services"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <Services />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />
        <Route
          path="/coaches"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <Coaches />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />
        <Route
          path="/details/:id"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <Details />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />

        <Route
          path="/shopping-cart"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <ShoppingCart />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />

        <Route
          path="/checkout"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />

        <Route
          path="/thank-you"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <ThankYou />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />

        <Route
          path="/booking-calendar"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <BookingCalendar />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />
        <Route
          path="/file-upload"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <FileUpload />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />
        <Route
          path="/advanced-search"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <AdvancedSearch />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />

        <Route
          path="/quiz"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <QuizPage />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />

        <Route
          path="/account"
          element={
            <RouteErrorBoundary>
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            </RouteErrorBoundary>
          }
        />

        <Route
          path="/admin"
          element={
            <RouteErrorBoundary>
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            </RouteErrorBoundary>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} /> {/* path="*" matches not defined above. go to login page*/}
      </Routes>
    </Suspense>
  );
};

const ConditionalChatbot = ({ pathname }) => {
  const isHomePage = pathname === '/' || pathname === '/home';  //Only shows the chatbot on Home page

  if (!isHomePage) {
    return null;   //If not Home, don’t render anything.
  }

  return (
    <Suspense fallback={<LoadingSpinner />}>  {/*Loads the chatbot only when needed*/}
      <ChatbotEnhanced />
    </Suspense>
  );
};

export default App;
