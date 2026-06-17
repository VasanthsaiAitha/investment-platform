import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react';
import type { DashboardPreferences, User, UserRole } from '@vanguard-investment-platform/shared-types';

type AuthState = Readonly<{
  user: User;
}>;

type AuthAction =
  | Readonly<{ type: 'setRole'; role: UserRole }>
  | Readonly<{ type: 'setPreferences'; preferences: DashboardPreferences }>;

type AuthContextValue = AuthState &
  Readonly<{
    setRole: (role: UserRole) => void;
    setPreferences: (preferences: DashboardPreferences) => void;
    canView: (feature: keyof DashboardPreferences) => boolean;
  }>;

const defaultUser: User = {
  id: 'u-100',
  name: 'Admin',
  role: 'Admin',
  preferences: {
    showMarketData: true,
    showPortfolio: true,
  },
};

const AuthContext = createContext<AuthContextValue | null>(null);

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'setRole':
      return { user: { ...state.user, role: action.role } };
    case 'setPreferences':
      return { user: { ...state.user, preferences: action.preferences } };
    default:
      return state;
  }
}

export function AuthProvider({ children, initialUser = defaultUser }: Readonly<{ children: ReactNode; initialUser?: User }>) {
  const [state, dispatch] = useReducer(authReducer, { user: initialUser });

  const value = useMemo<AuthContextValue>(
    () => ({
      user: state.user,
      setRole: (role) => dispatch({ type: 'setRole', role }),
      setPreferences: (preferences) => dispatch({ type: 'setPreferences', preferences }),
      canView: (feature) => state.user.role === 'Admin' || state.user.preferences[feature],
    }),
    [state.user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return value;
}

export default AuthProvider;
