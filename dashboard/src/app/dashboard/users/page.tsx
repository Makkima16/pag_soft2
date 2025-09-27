'use client';

import React, { useState } from 'react';
import { useQuery, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Link from 'next/link';
import { ShieldAlert, AlertTriangle, Loader2, Users, Search, PlusCircle, Edit2, Trash2 } from 'lucide-react';

// Assuming your updated services are in these paths
import { getUserDetails, getAllUsers} from '@/services/users';
import { User } from '@/types/users.type';

const UsersPageContent: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10;

  // 1. Fetch current user's details to check role
  const userEmail = typeof window !== 'undefined' ? localStorage.getItem('userEmail') : null;
  const { 
    data: currentUserData, 
    isLoading: isLoadingCurrentUser, 
    isError: isErrorCurrentUser, 
    error: currentUserError 
  } = useQuery<User, Error>({
    queryKey: ['currentUserDetails', userEmail],
    queryFn: () => {
      if (!userEmail) throw new Error("User session not found. Please log in.");
      return getUserDetails(userEmail);
    },
    enabled: !!userEmail,
    retry: 1,
  });

  const currentUserRole = currentUserData?.role;

  // 2. Fetch all users if current user is admin
  const { 
    data: allUsers, 
    isLoading: isLoadingAllUsers, 
    isError: isErrorAllUsers, 
    error: allUsersError 
  } = useQuery<User[], Error>({
    queryKey: ['allUsers'],
    queryFn: getAllUsers,
    enabled: !!currentUserData && currentUserRole === 'admin' && !isLoadingCurrentUser, // Only fetch if admin
  });

  // --- Render logic based on user role and data fetching states ---

  if (isLoadingCurrentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-150px)] p-4">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">Verifying access...</p>
      </div>
    );
  }

  if (isErrorCurrentUser || !currentUserData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-150px)] p-4 text-center">
        <AlertTriangle className="h-12 w-12 text-red-500" />
        <p className="mt-4 text-lg text-red-600 dark:text-red-400">
          Error verifying user session.
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          {currentUserError?.message || "Could not retrieve your user details."}
        </p>
        <Link href="/auth/login" className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
          Go to Login
        </Link>
      </div>
    );
  }

  if (currentUserRole !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-150px)] p-4 text-center">
        <ShieldAlert className="h-12 w-12 text-orange-500" />
        <p className="mt-4 text-lg text-orange-600 dark:text-orange-400">Access Denied</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          You do not have permission to view this page.
        </p>
        <Link href="/dashboard" className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  // If admin, proceed to show user management content
  const filteredUsers = allUsers?.filter(user =>
    user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  return (
    <div className="p-4 md:p-6 min-h-[calc(100vh-100px)]"> {/* Adjust min-h as needed */}
      <header className="mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
          User Management
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          View, add, and manage system users.
        </p>
      </header>

      {/* Search and Add User Bar */}
      <div className="mb-6 p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 border border-slate-200 dark:border-slate-700">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search users..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:text-white"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset to first page on search
            }}
          />
        </div>
        <button 
          // onClick={() => {/* Implement add user modal or navigation */}}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
        >
          <PlusCircle size={16} /> Add New User
        </button>
      </div>

      {/* User Table Section */}
      {isLoadingAllUsers && (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          <p className="ml-3 text-slate-600 dark:text-slate-300">Loading users...</p>
        </div>
      )}

      {isErrorAllUsers && (
        <div className="p-4 mb-6 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-md text-center">
          <AlertTriangle className="inline-block mr-2" size={18} />
          Error loading users: {allUsersError?.message || "An unknown error occurred."}
        </div>
      )}

      {!isLoadingAllUsers && !isErrorAllUsers && (
        <>
          {currentUsers.length === 0 ? (
            <div className="text-center py-10 bg-white dark:bg-slate-800 rounded-lg shadow border border-slate-200 dark:border-slate-700">
              <Users size={40} className="mx-auto text-slate-400 dark:text-slate-500 mb-3" />
              <p className="text-slate-700 dark:text-slate-300 text-md font-semibold">
                {searchTerm ? "No users match your search." : "No users found."}
              </p>
              {!searchTerm && (
                <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                  Try adding a new user.
                </p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto shadow-md rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="min-w-full w-full bg-white dark:bg-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-700/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Full Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Role</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Phone</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {currentUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-700 dark:text-slate-200">{user.fullName}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300">{user.email}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm">
                        <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full capitalize
                          ${user.role === 'admin' ? 'bg-red-100 text-red-800 dark:bg-red-700/30 dark:text-red-300' : 
                            user.role === 'manager' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-700/30 dark:text-yellow-300' :
                            user.role === 'dispatcher' ? 'bg-blue-100 text-blue-800 dark:bg-blue-700/30 dark:text-blue-300' :
                            user.role === 'deliver' ? 'bg-green-100 text-green-800 dark:bg-green-700/30 dark:text-green-300' :
                            'bg-slate-100 text-slate-800 dark:bg-slate-600 dark:text-slate-200'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300">{user.phoneNumber || 'N/A'}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                        <button 
                          // onClick={() => {/* Implement edit user */}}
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 mr-3 transition"
                          title="Edit user"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          // onClick={() => {/* Implement delete user */}}
                          className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition"
                          title="Delete user"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Previous
              </button>
              {/* Simple page numbers, could be enhanced for many pages */}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                 (page === 1 || page === totalPages || (page >= currentPage -1 && page <= currentPage + 1)) ? (
                    <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-1.5 text-xs rounded-md border transition ${
                        page === currentPage 
                            ? 'bg-blue-600 text-white border-blue-600 font-semibold' 
                            : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600'
                        }`}
                    >
                        {page}
                    </button>
                 ) : (page === currentPage - 2 || page === currentPage + 2) ? (
                    <span key={page} className="px-1 py-1.5 text-xs text-slate-500 dark:text-slate-400">...</span>
                 ) : null
              ))}
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Wrapper para QueryClientProvider
const queryClient = new QueryClient();
const UsersPageWithProvider: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <UsersPageContent />
    </QueryClientProvider>
  );
};

export default UsersPageWithProvider;
