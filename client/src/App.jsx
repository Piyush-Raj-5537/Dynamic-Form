import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './components/common/Toast';
import Navbar from './components/common/Navbar';
import Dashboard from './components/Dashboard/Dashboard';
import FormBuilder from './components/FormBuilder/FormBuilder';
import FormRenderer from './components/FormRenderer/FormRenderer';
import ResponsesView from './components/Dashboard/ResponsesView';
import './App.css';

function App() {
  return (
    <Router>
      <ToastProvider>
        <div className="app">
          <Navbar />
          <main className="app-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/builder" element={<FormBuilder />} />
              <Route path="/builder/:id" element={<FormBuilder />} />
              <Route path="/form/:id" element={<FormRenderer />} />
              <Route path="/form/:id/responses" element={<ResponsesView />} />
            </Routes>
          </main>
        </div>
      </ToastProvider>
    </Router>
  );
}

export default App;
