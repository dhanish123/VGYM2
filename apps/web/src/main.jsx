
import React from 'react';
import { StrictMode } from 'react'; // helps catch problems in development.
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux'; //makes Redux store available to all comp.
import { PersistGate } from 'redux-persist/integration/react';//reloads saved Redux data from local storage.
import './index.css';
import App from './App.jsx';     //main comp of app.
import { store, persistor } from './store'; //store → manages app data , persistor → keeps data after refresh
import { configureAxiosAuth } from './api/axiosClient';
import { refreshAccessToken, clearUser } from './store/slices/userSlice';

configureAxiosAuth({
  getAccessToken: () => store.getState().user.accessToken || localStorage.getItem('accessToken'),
  onRefreshToken: async () => {
    const result = await store.dispatch(refreshAccessToken()).unwrap();
    return result.accessToken;
  },
  onAuthFailure: () => {
    store.dispatch(clearUser());
  },
});

class ErrorBoundary extends React.Component {   // ErrorBoundary = Catches runtime errors in app. //R.Comp=inherit standrd rect comp
  constructor(props) {                     //constructor = setup fn for class.It runs automatically when class used.
    super(props);            // calls parent class constructor.,parent class is React.Component.
    this.state = { hasError: false };  //access the comp using this
  }                                     //super special keyword in JS.It calls constructor of parent class.

  static getDerivedStateFromError(error) {
    return { hasError: true };                      //If something breaks, mark component as having an error
  }                                                 //static = React calls this method by itself, not use this

  componentDidCatch(error, errorInfo) {
    console.error('Application Error:', error, errorInfo);  //error → problem . errorInfo → tells where problem happened.
  }

  render() {                               
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '20px',                                    //Show error if crashed; otherwise, show app
          textAlign: 'center',
          fontFamily: 'Arial, sans-serif'
        }}>
          <h1>Something went wrong.</h1>
          <p>Please refresh the page or contact support.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

const initializeApp = () => {
  const rootElement = document.getElementById('root');         //Find root div, check it exists, & prepare React to render the app

  if (!rootElement) {
    throw new Error('Root element not found');
  }

  const root = createRoot(rootElement);

  root.render(
    <StrictMode>                    {/* helps catch problems in development.  */}
      <ErrorBoundary>                {/* Catches runtime errors in app. */}
        <Provider store={store}>     {/* makes Redux store available to all comp. */}
          <PersistGate loading={null} persistor={persistor}> {/* reloads saved Redux data from local storage. */}
            <App />
          </PersistGate>
        </Provider>
      </ErrorBoundary>
    </StrictMode>
  );
};

initializeApp();   // app start
