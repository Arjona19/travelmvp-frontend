'use client';

import { useState } from 'react';

interface PlatformConfigTabProps {
  handleCleanOperationalData: (password: string) => Promise<{ success: boolean; message: string }>;
  handleCreateUser: (userForm: any) => Promise<{ success: boolean; message: string }>;
  showMessage: (title: string, content: string, type?: 'success' | 'error' | 'warning') => void;
}

export default function PlatformConfigTab({
  handleCleanOperationalData,
  handleCreateUser,
  showMessage,
}: PlatformConfigTabProps) {
  const [cleanPassword, setCleanPassword] = useState('');
  const [showCleanModal, setShowCleanModal] = useState(false);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [createUserForm, setCreateUserForm] = useState({
    email: '',
    password: '',
    role: 'ADMIN',
  });
  const [loadingClean, setLoadingClean] = useState(false);
  const [loadingCreateUser, setLoadingCreateUser] = useState(false);

  const handleCleanData = async () => {
    if (!cleanPassword.trim()) {
      showMessage('Error', 'Debe ingresar la contraseña de limpieza', 'error');
      return;
    }

    setLoadingClean(true);
    try {
      const result = await handleCleanOperationalData(cleanPassword);
      showMessage(result.success ? 'Éxito' : 'Error', result.message, result.success ? 'success' : 'error');
      if (result.success) {
        setShowCleanModal(false);
        setCleanPassword('');
      }
    } catch (error) {
      showMessage('Error', 'Error al limpiar datos operativos', 'error');
    } finally {
      setLoadingClean(false);
    }
  };

  const handleCreateUserSubmit = async () => {
    if (!createUserForm.email.trim() || !createUserForm.password.trim()) {
      showMessage('Error', 'Debe completar todos los campos', 'error');
      return;
    }

    setLoadingCreateUser(true);
    try {
      const result = await handleCreateUser(createUserForm);
      showMessage(result.success ? 'Éxito' : 'Error', result.message, result.success ? 'success' : 'error');
      if (result.success) {
        setShowCreateUserModal(false);
        setCreateUserForm({ email: '', password: '', role: 'ADMIN' });
      }
    } catch (error) {
      showMessage('Error', 'Error al crear usuario', 'error');
    } finally {
      setLoadingCreateUser(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-600">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Configuración de la Plataforma</h2>
          <p className="text-gray-600 dark:text-gray-400">Herramientas de administración del sistema</p>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <span className="text-red-600 dark:text-red-400 text-2xl">🗑️</span>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-red-800 dark:text-red-300">Limpieza de Datos Operativos</h3>
                <p className="mt-2 text-sm text-red-700 dark:text-red-400">
                  Esta acción eliminará permanentemente todas las reservas, vehículos y proveedores existentes,
                  incluyendo datos relacionados como pagos, despachos e invoices. Esta operación no se puede deshacer.
                </p>
                <div className="mt-4">
                  <button
                    onClick={() => setShowCleanModal(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    🗑️ Limpiar Datos Operativos
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <span className="text-blue-600 dark:text-blue-400 text-2xl">👤</span>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-blue-800 dark:text-blue-300">Gestión de Usuarios</h3>
                <p className="mt-2 text-sm text-blue-700 dark:text-blue-400">
                  Crear nuevos usuarios administradores o proveedores para el sistema.
                </p>
                <div className="mt-4">
                  <button
                    onClick={() => setShowCreateUserModal(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    ➕ Crear Usuario
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Operational Data Modal */}
      {showCleanModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center mb-4">
              <div className="bg-red-100 dark:bg-red-900/50 rounded-full p-2 mr-3">
                <span className="text-red-600 dark:text-red-400 text-xl">⚠️</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Limpieza de Datos Operativos</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Esta acción eliminará permanentemente todos los datos operativos.
            </p>
            <div className="space-y-4">
              <input
                type="password"
                value={cleanPassword}
                onChange={(e) => setCleanPassword(e.target.value)}
                placeholder="Contraseña de administrador"
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
              />
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowCleanModal(false);
                  setCleanPassword('');
                }}
                className="px-4 py-2 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancelar
              </button>
              <button
                onClick={handleCleanData}
                disabled={!cleanPassword.trim() || loadingClean}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {loadingClean && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                )}
                Confirmar Limpieza
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showCreateUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center mb-4">
              <div className="bg-blue-100 rounded-full p-2 mr-3">
                <span className="text-blue-600 text-xl">👤</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Crear Nuevo Usuario</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Complete los datos para crear un nuevo usuario administrador o proveedor.
            </p>
            <div className="space-y-4">
              <input
                type="email"
                value={createUserForm.email}
                onChange={(e) => setCreateUserForm({...createUserForm, email: e.target.value})}
                placeholder="Email del usuario"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <input
                type="password"
                value={createUserForm.password}
                onChange={(e) => setCreateUserForm({...createUserForm, password: e.target.value})}
                placeholder="Contraseña"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <select
                value={createUserForm.role}
                onChange={(e) => setCreateUserForm({...createUserForm, role: e.target.value})}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="ADMIN">Administrador</option>
                <option value="PROVIDER">Proveedor</option>
              </select>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowCreateUserModal(false);
                  setCreateUserForm({ email: '', password: '', role: 'ADMIN' });
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateUserSubmit}
                disabled={!createUserForm.email.trim() || !createUserForm.password.trim() || loadingCreateUser}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {loadingCreateUser && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                )}
                Crear Usuario
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}