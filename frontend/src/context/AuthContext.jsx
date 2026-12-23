import { createContext, useContext, useReducer, useEffect } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return { ...state, user: action.payload.user, token: action.payload.token, isAuthenticated: true, isLoading: false };
    case 'LOGOUT':
      return { ...initialState, isLoading: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'HYDRATE':
      return { ...state, ...action.payload, isLoading: false };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const token = localStorage.getItem('libratrack_token');
    const user  = localStorage.getItem('libratrack_user');
    if (token && user) {
      dispatch({ type: 'HYDRATE', payload: { token, user: JSON.parse(user), isAuthenticated: true } });
    } else {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const login = async (email, password) => {
    const { data } = await authApi.login({ email, password });
    localStorage.setItem('libratrack_token', data.token);
    localStorage.setItem('libratrack_user',  JSON.stringify(data.user));
    dispatch({ type: 'LOGIN_SUCCESS', payload: data });
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('libratrack_token');
    localStorage.removeItem('libratrack_user');
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
