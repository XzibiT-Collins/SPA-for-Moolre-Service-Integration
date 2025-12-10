import React, { useState } from 'react';
import { Menu, Send, CheckCircle, List, DollarSign, UserCheck, Search, Settings, Save, Edit2 } from 'lucide-react';

// Configuration
// Configuration
const getBaseUrl = () => localStorage.getItem('api_base_url') || 'http://localhost:8080';

// Toast notification component
const Toast = ({ message, type, onClose }) => {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';

  return (
    <div className={`fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in`}>
      {message}
    </div>
  );
};

// API Service
const api = {
  async sendSMS(data, sendType = 'POST') {
    const response = await fetch(`${getBaseUrl()}/sms/send?sendType=${sendType}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.description || 'Failed to send SMS');
    }
    return response.json();
  },

  async getSMSStatus(ref) {
    const response = await fetch(`${getBaseUrl()}/sms/get-status/${ref}`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.description || 'Failed to get SMS status');
    }
    return response.text();
  },

  async getAllMessages() {
    const response = await fetch(`${getBaseUrl()}/sms/all`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.description || 'Failed to fetch messages');
    }
    return response.json();
  },

  async initiatePayment(data) {
    const response = await fetch(`${getBaseUrl()}/payments/initiate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.description || 'Failed to initiate payment');
    }
    return response.text();
  },

  async validatePayee(data) {
    const response = await fetch(`${getBaseUrl()}/payments/validate-payee`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.description || 'Failed to validate payee');
    }
    return response.text();
  },

  async getPaymentStatus(referenceId) {
    const response = await fetch(`${getBaseUrl()}/payments/status/${referenceId}`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.description || 'Failed to get payment status');
    }
    return response.text();
  }
};

// SMS Module Components
const SendSMSForm = ({ showToast }) => {
  const [formData, setFormData] = useState({ recipient: '', message: '' });
  const [sendType, setSendType] = useState('POST');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!formData.recipient || !formData.message) {
      showToast('All fields are required', 'error');
      return;
    }

    setLoading(true);
    try {
      const result = await api.sendSMS(formData, sendType);
      showToast(result.message || 'SMS sent successfully', 'success');
      setFormData({ recipient: '', message: '' });
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <Send className="w-5 h-5" />
        Send SMS
      </h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Recipient</label>
          <input
            type="text"
            value={formData.recipient}
            onChange={(e) => setFormData({ ...formData, recipient: e.target.value })}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Enter recipient number"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Message</label>
          <textarea
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            rows="3"
            placeholder="Enter message content"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Send Type</label>
          <select
            value={sendType}
            onChange={(e) => setSendType(e.target.value)}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="POST">POST</option>
            <option value="GET">GET</option>
          </select>
        </div>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
        >
          {loading ? 'Sending...' : 'Send SMS'}
        </button>
      </div>
    </div>
  );
};

const CheckSMSStatus = ({ showToast }) => {
  const [ref, setRef] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    if (!ref) {
      showToast('Reference ID is required', 'error');
      return;
    }

    setLoading(true);
    try {
      const result = await api.getSMSStatus(ref);
      setStatus(result);
      showToast('Status retrieved successfully', 'success');
    } catch (error) {
      showToast(error.message, 'error');
      setStatus(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <CheckCircle className="w-5 h-5" />
        Check SMS Status
      </h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Reference ID</label>
          <input
            type="text"
            value={ref}
            onChange={(e) => setRef(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleCheck()}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Enter reference ID"
          />
        </div>
        <button
          onClick={handleCheck}
          disabled={loading}
          className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
        >
          {loading ? 'Checking...' : 'Check Status'}
        </button>
        {status && (
          <div className="mt-4 p-4 bg-gray-50 rounded-md">
            <h3 className="font-medium mb-2">Status Result:</h3>
            <pre className="text-sm whitespace-pre-wrap">{status}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

const MessageHistory = ({ showToast }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const result = await api.getAllMessages();
      setMessages(result.content || []);
      showToast('Messages loaded successfully', 'success');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <List className="w-5 h-5" />
          Message History
        </h2>
        <button
          onClick={fetchMessages}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition"
        >
          {loading ? 'Loading...' : 'Load Messages'}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">ID</th>
              <th className="px-4 py-2 text-left">Recipient</th>
              <th className="px-4 py-2 text-left">Message</th>
              <th className="px-4 py-2 text-left">Reference</th>
              <th className="px-4 py-2 text-left">Created At</th>
            </tr>
          </thead>
          <tbody>
            {messages.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-4 text-gray-500">
                  No messages found. Click "Load Messages" to fetch.
                </td>
              </tr>
            ) : (
              messages.map((msg) => (
                <tr key={msg.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">{msg.id}</td>
                  <td className="px-4 py-2">{msg.recipient}</td>
                  <td className="px-4 py-2">{msg.messageBody}</td>
                  <td className="px-4 py-2">{msg.ref}</td>
                  <td className="px-4 py-2">{new Date(msg.createdAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Payment Module Components
const InitiatePaymentForm = ({ showToast }) => {
  const [formData, setFormData] = useState({
    receiver: '',
    amount: '',
    channel: 'MTN',
    reference: '',
    sublistid: ''
  });
  const [loading, setLoading] = useState(false);

  const channels = ['MTN', 'TELECEL', 'AIRTEL_TIGO', 'BANK'];

  const handleSubmit = async () => {
    if (!formData.receiver || !formData.channel) {
      showToast('Receiver and Channel are required', 'error');
      return;
    }
    if (formData.amount && formData.amount < 1) {
      showToast('Amount must be at least 1', 'error');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        amount: formData.amount ? parseFloat(formData.amount) : undefined
      };
      const result = await api.initiatePayment(payload);
      showToast(result || 'Payment initiated successfully', 'success');
      setFormData({ receiver: '', amount: '', channel: 'MTN', reference: '', sublistid: '' });
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <DollarSign className="w-5 h-5" />
        Initiate Payment
      </h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Receiver *</label>
          <input
            type="text"
            value={formData.receiver}
            onChange={(e) => setFormData({ ...formData, receiver: e.target.value })}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Enter receiver number"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Amount</label>
          <input
            type="number"
            min="1"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Enter amount"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Channel *</label>
          <select
            value={formData.channel}
            onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            {channels.map(channel => (
              <option key={channel} value={channel}>{channel}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Reference</label>
          <input
            type="text"
            value={formData.reference}
            onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Enter reference"
          />
        </div>
        {formData.channel === 'BANK' && (
          <div>
            <label className="block text-sm font-medium mb-1">Sublist ID</label>
            <input
              type="text"
              value={formData.sublistid}
              onChange={(e) => setFormData({ ...formData, sublistid: e.target.value })}
              className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter sublist ID"
            />
          </div>
        )}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
        >
          {loading ? 'Processing...' : 'Initiate Payment'}
        </button>
      </div>
    </div>
  );
};

const ValidatePayeeForm = ({ showToast }) => {
  const [formData, setFormData] = useState({
    receiver: '',
    channel: 'MTN',
    sublistid: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const channels = ['MTN', 'TELECEL', 'AIRTEL_TIGO', 'BANK'];

  const handleSubmit = async () => {
    if (!formData.receiver || !formData.channel) {
      showToast('Receiver and Channel are required', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await api.validatePayee(formData);
      setResult(response);
      showToast('Payee validated successfully', 'success');
    } catch (error) {
      showToast(error.message, 'error');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <UserCheck className="w-5 h-5" />
        Validate Payee
      </h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Receiver *</label>
          <input
            type="text"
            value={formData.receiver}
            onChange={(e) => setFormData({ ...formData, receiver: e.target.value })}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Enter receiver number"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Channel *</label>
          <select
            value={formData.channel}
            onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            {channels.map(channel => (
              <option key={channel} value={channel}>{channel}</option>
            ))}
          </select>
        </div>
        {formData.channel === 'BANK' && (
          <div>
            <label className="block text-sm font-medium mb-1">Sublist ID</label>
            <input
              type="text"
              value={formData.sublistid}
              onChange={(e) => setFormData({ ...formData, sublistid: e.target.value })}
              className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter sublist ID"
            />
          </div>
        )}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
        >
          {loading ? 'Validating...' : 'Validate Payee'}
        </button>
        {result && (
          <div className="mt-4 p-4 bg-gray-50 rounded-md">
            <h3 className="font-medium mb-2">Validation Result:</h3>
            <pre className="text-sm whitespace-pre-wrap">{result}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

const CheckPaymentStatus = ({ showToast }) => {
  const [referenceId, setReferenceId] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    if (!referenceId) {
      showToast('Reference ID is required', 'error');
      return;
    }

    setLoading(true);
    try {
      const result = await api.getPaymentStatus(referenceId);
      setStatus(result);
      showToast('Status retrieved successfully', 'success');
    } catch (error) {
      showToast(error.message, 'error');
      setStatus(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <Search className="w-5 h-5" />
        Check Payment Status
      </h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Reference ID</label>
          <input
            type="text"
            value={referenceId}
            onChange={(e) => setReferenceId(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleCheck()}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Enter reference ID"
          />
        </div>
        <button
          onClick={handleCheck}
          disabled={loading}
          className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
        >
          {loading ? 'Checking...' : 'Check Status'}
        </button>
        {status && (
          <div className="mt-4 p-4 bg-gray-50 rounded-md">
            <h3 className="font-medium mb-2">Payment Status:</h3>
            <pre className="text-sm whitespace-pre-wrap">{status}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

// Main App Component
export default function App() {
  const [activeTab, setActiveTab] = useState('sms');
  const [toast, setToast] = useState(null);
  const [baseUrl, setBaseUrl] = useState(getBaseUrl());
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [tempUrl, setTempUrl] = useState(baseUrl);

  const showToast = (message, type) => {
    setToast({ message, type });
  };

  const handleSaveUrl = () => {
    localStorage.setItem('api_base_url', tempUrl);
    setBaseUrl(tempUrl);
    setIsEditingUrl(false);
    showToast('Base URL updated successfully', 'success');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-900">Moolre API Test Dashboard</h1>
          <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border">
            <Settings className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-600">Base URL:</span>
            {isEditingUrl ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={tempUrl}
                  onChange={(e) => setTempUrl(e.target.value)}
                  className="px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  onClick={handleSaveUrl}
                  className="p-1 text-green-600 hover:bg-green-50 rounded"
                  title="Save"
                >
                  <Save className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-800 font-mono">{baseUrl}</span>
                <button
                  onClick={() => setIsEditingUrl(true)}
                  className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <div className="flex gap-2 border-b">
            <button
              onClick={() => setActiveTab('sms')}
              className={`px-6 py-3 font-medium transition ${activeTab === 'sms'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              SMS Operations
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`px-6 py-3 font-medium transition ${activeTab === 'payments'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              Payment Operations
            </button>
          </div>
        </div>

        {activeTab === 'sms' ? (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <SendSMSForm showToast={showToast} />
              <CheckSMSStatus showToast={showToast} />
            </div>
            <MessageHistory showToast={showToast} />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <InitiatePaymentForm showToast={showToast} />
              <ValidatePayeeForm showToast={showToast} />
            </div>
            <CheckPaymentStatus showToast={showToast} />
          </div>
        )}
      </div>
    </div>
  );
}