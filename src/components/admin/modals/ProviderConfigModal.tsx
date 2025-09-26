'use client';

import { useState, useEffect } from 'react';

interface Provider {
  id: string;
  name: string;
  contact: string;
  commission: number;
  phone?: string;
  email?: string;
  isActive?: boolean;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
  smtpSecure?: boolean;
  canManageBookings?: boolean;
  canManageVehicles?: boolean;
  canManageDrivers?: boolean;
  canViewReports?: boolean;
  canSendEmails?: boolean;
  userEmail?: string;
  hasChangedPassword?: boolean;
}

interface ProviderConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: Provider | null;
  onSave: (configData: {
    isActive: boolean;
    userEmail: string;
    userPassword: string;
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    smtpPassword: string;
    smtpSecure: boolean;
    canManageBookings: boolean;
    canManageVehicles: boolean;
    canManageDrivers: boolean;
    canViewReports: boolean;
    canSendEmails: boolean;
  }) => Promise<{ success: boolean; message: string }>;
  onResetPassword: (providerId: string) => Promise<{ success: boolean; message: string }>;
  onResendCredentials: (providerId: string) => Promise<{ success: boolean; message: string }>;
  loading: boolean;
}

function generateTemporaryPassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

export default function ProviderConfigModal({
  isOpen,
  onClose,
  provider,
  onSave,
  onResetPassword,
  onResendCredentials,
  loading,
}: ProviderConfigModalProps) {
  const [activeTab, setActiveTab] = useState('access');
  const [form, setForm] = useState({
    isActive: true,
    userEmail: '',
    userPassword: '',
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPassword: '',
    smtpSecure: false,
    canManageBookings: true,
    canManageVehicles: true,
    canManageDrivers: true,
    canViewReports: false,
    canSendEmails: true,
  });

  useEffect(() => {
    if (provider && isOpen) {
      setForm({
        isActive: provider.isActive ?? true,
        userEmail: '',
        userPassword: '',
        smtpHost: provider.smtpHost || '',
        smtpPort: provider.smtpPort || 587,
        smtpUser: provider.smtpUser || '',
        smtpPassword: provider.smtpPassword || '',
        smtpSecure: provider.smtpSecure ?? false,
        canManageBookings: provider.canManageBookings ?? true,
        canManageVehicles: provider.canManageVehicles ?? true,
        canManageDrivers: provider.canManageDrivers ?? true,
        canViewReports: provider.canViewReports ?? false,
        canSendEmails: provider.canSendEmails ?? true,
      });
    }
  }, [provider, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await onSave(form);
    if (result.success) {
      onClose();
    }
  };

  if (!isOpen || !provider) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-5xl max-h-[95vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center">
              <div className="bg-white/20 rounded-full p-3 mr-4">
                <span className="text-2xl">⚙️</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">Configurar Proveedor</h2>
                <p className="text-purple-100 mt-1">{provider.name}</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-purple-100 border border-purple-300 rounded-lg hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 bg-white text-purple-600 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium transition-all shadow-lg hover:shadow-xl"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600 mr-2"></div>
                )}
                <span>💾</span>
                <span className="ml-2">Guardar</span>
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-t border-purple-400">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'access', label: '🔓 Acceso', desc: 'Control de acceso' },
                { id: 'user', label: '👤 Usuario', desc: 'Cuenta y credenciales' },
                { id: 'email', label: '📧 Email', desc: 'Configuración SMTP' },
                { id: 'modules', label: '🛡️ Módulos', desc: 'Permisos de acceso' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-white text-white'
                      : 'border-transparent text-purple-200 hover:text-white hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center">
                    <span className="mr-2">{tab.label.split(' ')[0]}</span>
                    <div className="text-left">
                      <div>{tab.label.split(' ').slice(1).join(' ')}</div>
                      <div className="text-xs opacity-75">{tab.desc}</div>
                    </div>
                  </div>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-8">
            {/* Tab Content */}
            {activeTab === 'access' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-6 rounded-xl border border-green-200 dark:border-green-800">
                  <div className="flex items-center mb-6">
                    <div className="bg-green-100 dark:bg-green-800 rounded-full p-3 mr-4">
                      <span className="text-green-600 dark:text-green-400 text-2xl">🔓</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Control de Acceso</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Gestiona el acceso del proveedor al sistema</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="flex items-center p-4 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) => setForm({...form, isActive: e.target.checked})}
                        className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                      />
                      <div className="ml-4">
                        <div className="font-medium text-gray-900 dark:text-white">Proveedor Activo</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Permite que el proveedor acceda al sistema y gestione sus recursos</div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'user' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center mb-6">
                    <div className="bg-blue-100 dark:bg-blue-800 rounded-full p-3 mr-4">
                      <span className="text-blue-600 dark:text-blue-400 text-2xl">👤</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Cuenta de Usuario</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Configura la cuenta y credenciales del proveedor</p>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email del Proveedor</label>
                      <input
                        type="email"
                        value={form.userEmail}
                        onChange={(e) => setForm({...form, userEmail: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                        placeholder="usuario@proveedor.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Contraseña</label>
                      <div className="flex gap-3">
                        <input
                          type="password"
                          value={form.userPassword}
                          onChange={(e) => setForm({...form, userPassword: e.target.value})}
                          className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                          placeholder="Contraseña segura"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const tempPassword = generateTemporaryPassword();
                            setForm({...form, userPassword: tempPassword});
                          }}
                          className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium"
                        >
                          Generar
                        </button>
                      </div>
                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        Use "Generar" para crear una contraseña segura que el proveedor deberá cambiar en su primer inicio de sesión.
                      </p>
                    </div>

                    {/* Credential Management Actions */}
                    <div className="mt-6 pt-4 border-t border-blue-200 dark:border-blue-700">
                      <h5 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Gestión de Credenciales</h5>
                      <div className="flex gap-3 flex-wrap">
                        {/* Reset Password - Only show if user has already changed password */}
                        {provider?.hasChangedPassword && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!provider) return;
                              await onResetPassword(provider.id);
                            }}
                            disabled={loading}
                            className="px-4 py-2 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium transition-colors"
                          >
                            <span>🔄</span>
                            Resetear Contraseña
                          </button>
                        )}

                        {/* Resend Credentials - Only show if user hasn't changed password yet */}
                        {provider && !provider.hasChangedPassword && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!provider) return;
                              await onResendCredentials(provider.id);
                            }}
                            disabled={loading}
                            className="px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium transition-colors"
                          >
                            <span>📧</span>
                            Reenviar Credenciales
                          </button>
                        )}
                      </div>
                      <p className="mt-3 text-xs text-gray-600 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                        {provider?.hasChangedPassword
                          ? 'Resetear Contraseña genera una nueva contraseña y envía un email al proveedor.'
                          : 'Reenviar Credenciales envía las credenciales actuales por email al proveedor.'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'email' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-6 rounded-xl border border-purple-200 dark:border-purple-800">
                  <div className="flex items-center mb-6">
                    <div className="bg-purple-100 dark:bg-purple-800 rounded-full p-3 mr-4">
                      <span className="text-purple-600 dark:text-purple-400 text-2xl">📧</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Configuración de Email</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Configura el servidor SMTP para envío de correos</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">SMTP Host</label>
                        <input
                          type="text"
                          value={form.smtpHost}
                          onChange={(e) => setForm({...form, smtpHost: e.target.value})}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                          placeholder="smtp.gmail.com"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Puerto</label>
                        <input
                          type="number"
                          value={form.smtpPort}
                          onChange={(e) => setForm({...form, smtpPort: Number(e.target.value)})}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                          placeholder="587"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Usuario SMTP</label>
                      <input
                        type="text"
                        value={form.smtpUser}
                        onChange={(e) => setForm({...form, smtpUser: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                        placeholder="usuario@email.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Contraseña SMTP</label>
                      <input
                        type="password"
                        value={form.smtpPassword}
                        onChange={(e) => setForm({...form, smtpPassword: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                        placeholder="Contraseña SMTP"
                      />
                    </div>
                    <label className="flex items-center p-4 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                      <input
                        type="checkbox"
                        checked={form.smtpSecure}
                        onChange={(e) => setForm({...form, smtpSecure: e.target.checked})}
                        className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                      />
                      <div className="ml-4">
                        <div className="font-medium text-gray-900 dark:text-white">Conexión Segura</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">SSL/TLS para envío seguro de correos</div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'modules' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-6 rounded-xl border border-orange-200 dark:border-orange-800">
                  <div className="flex items-center mb-6">
                    <div className="bg-orange-100 dark:bg-orange-800 rounded-full p-3 mr-4">
                      <span className="text-orange-600 dark:text-orange-400 text-2xl">🛡️</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Acceso a Módulos</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Controla qué módulos puede acceder el proveedor</p>
                    </div>
                  </div>
                  <div className="space-y-6">
                    {/* Provider Modules */}
                    <div className="space-y-4">
                      <h5 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wide">Módulos del Proveedor</h5>

                      {/* Bookings Module */}
                      <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow">
                        <div className="flex items-center">
                          <span className="text-2xl mr-4">📋</span>
                          <div>
                            <div className="font-semibold text-gray-900 dark:text-white">Reservas</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">Gestionar reservas y asignaciones</div>
                          </div>
                        </div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={form.canManageBookings}
                            onChange={(e) => setForm({...form, canManageBookings: e.target.checked})}
                            className="h-5 w-5 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 font-medium">Permitir</span>
                        </label>
                      </div>

                      {/* Vehicles Module */}
                      <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow">
                        <div className="flex items-center">
                          <span className="text-2xl mr-4">🚗</span>
                          <div>
                            <div className="font-semibold text-gray-900 dark:text-white">Vehículos</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">Control de flota y vehículos</div>
                          </div>
                        </div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={form.canManageVehicles}
                            onChange={(e) => setForm({...form, canManageVehicles: e.target.checked})}
                            className="h-5 w-5 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 font-medium">Permitir</span>
                        </label>
                      </div>

                      {/* Drivers Module */}
                      <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow">
                        <div className="flex items-center">
                          <span className="text-2xl mr-4">👨‍✈️</span>
                          <div>
                            <div className="font-semibold text-gray-900 dark:text-white">Choferes</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">Gestionar choferes y conductores</div>
                          </div>
                        </div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={form.canManageDrivers}
                            onChange={(e) => setForm({...form, canManageDrivers: e.target.checked})}
                            className="h-5 w-5 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 font-medium">Permitir</span>
                        </label>
                      </div>

                      {/* Reports Module */}
                      <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow">
                        <div className="flex items-center">
                          <span className="text-2xl mr-4">📊</span>
                          <div>
                            <div className="font-semibold text-gray-900 dark:text-white">Reportes</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">Ver estadísticas y reportes</div>
                          </div>
                        </div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={form.canViewReports}
                            onChange={(e) => setForm({...form, canViewReports: e.target.checked})}
                            className="h-5 w-5 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 font-medium">Permitir</span>
                        </label>
                      </div>
                    </div>

                    {/* Additional Permissions */}
                    <div className="mt-6 pt-4 border-t border-orange-200 dark:border-orange-700">
                      <h5 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Permisos Adicionales</h5>
                      <label className="flex items-center p-4 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                        <input
                          type="checkbox"
                          checked={form.canSendEmails}
                          onChange={(e) => setForm({...form, canSendEmails: e.target.checked})}
                          className="h-5 w-5 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                        />
                        <div className="ml-4">
                          <div className="font-medium text-gray-900 dark:text-white">Enviar Emails</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Permite envío de correos electrónicos</div>
                        </div>
                      </label>
                    </div>

                    {/* Admin Only Modules */}
                    <div className="mt-6 pt-4 border-t border-orange-200 dark:border-orange-700">
                      <h5 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wide mb-3">Módulos Administrativos</h5>
                      <div className="space-y-2 opacity-60">
                        <div className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center">
                            <span className="text-lg mr-3">🏢</span>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Proveedores</div>
                          </div>
                          <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded font-medium">Solo Admin</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center">
                            <span className="text-lg mr-3">✈️</span>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Aeropuertos</div>
                          </div>
                          <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded font-medium">Solo Admin</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center">
                            <span className="text-lg mr-3">🏨</span>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Hoteles</div>
                          </div>
                          <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded font-medium">Solo Admin</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center">
                            <span className="text-lg mr-3">📍</span>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Zonas</div>
                          </div>
                          <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded font-medium">Solo Admin</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center">
                            <span className="text-lg mr-3">⚙️</span>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Configuración</div>
                          </div>
                          <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded font-medium">Super Admin</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}