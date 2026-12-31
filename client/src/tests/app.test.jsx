import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import authReducer from '../features/authSlice';
import { InternshipCard } from '../components/common/InternshipCard';
import { CertificateVerificationPage } from '../pages/public/CertificateVerificationPage';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { Navbar } from '../components/layout/Navbar';

function makeStore(authState = {}) {
  return configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        user: null,
        isAuthenticated: false,
        initialized: true,
        loading: false,
        ...authState,
      },
    },
  });
}

describe('INTERNIQO Frontend — Critical UI & RBAC Route Tests', () => {
  it('1. InternshipCard displays domain, duration, tasks, fee, and unpaid indicator', () => {
    const mockInternship = {
      _id: 'int-1',
      title: 'Full Stack MERN Development Internship',
      slug: 'full-stack-mern-development-internship',
      domain: 'Full Stack Development',
      summary: 'Build and deploy a complete MERN application.',
      duration: '8 Weeks',
      difficulty: 'Intermediate',
      skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind'],
      taskCount: 4,
      certificateFee: 499,
      enrollmentStatus: 'Open',
    };

    render(
      <MemoryRouter>
        <InternshipCard internship={mockInternship} />
      </MemoryRouter>
    );

    expect(screen.getByText('Full Stack MERN Development Internship')).toBeInTheDocument();
    expect(screen.getByText('Full Stack Development')).toBeInTheDocument();
    expect(screen.getByText('8 Weeks')).toBeInTheDocument();
    expect(screen.getByText('4 Projects')).toBeInTheDocument();
    expect(screen.getByText('₹499')).toBeInTheDocument();
    expect(screen.getByText('Enrollment Open')).toBeInTheDocument();
    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it('2. Navbar shows Login/Register for guests and Dashboard for authenticated students', () => {
    const { rerender } = render(
      <Provider store={makeStore()}>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();

    rerender(
      <Provider
        store={makeStore({
          isAuthenticated: true,
          user: { _id: 'u1', fullName: 'Priya', role: 'student' },
        })}
      >
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('3. ProtectedRoute blocks unauthenticated users and prevents students from entering admin routes', () => {
    render(
      <Provider store={makeStore()}>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <Routes>
            <Route path="/login" element={<div>Login Page</div>} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <div>Secret Admin Area</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByText('Login Page')).toBeInTheDocument();

    render(
      <Provider
        store={makeStore({
          isAuthenticated: true,
          user: { _id: 's1', fullName: 'Student', role: 'student' },
        })}
      >
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <Routes>
            <Route path="/student/dashboard" element={<div>Student Home</div>} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <div>Secret Admin Area</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByText('Student Home')).toBeInTheDocument();
    expect(screen.queryByText('Secret Admin Area')).not.toBeInTheDocument();
  });

  it('4. CertificateVerificationPage validates empty ID input and renders privacy notice', () => {
    render(
      <MemoryRouter initialEntries={['/verify-certificate']}>
        <CertificateVerificationPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Certificate Verification')).toBeInTheDocument();
    expect(screen.getByText(/Privacy Protection/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Verify Certificate/i }));
    expect(screen.getByText(/Please enter a certificate ID/i)).toBeInTheDocument();
  });
});
