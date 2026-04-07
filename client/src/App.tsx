import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AssetList from './components/AssetList';
import LocationList from './components/LocationList';
import UserList from './components/UserList';
import Dashboard from './components/Dashboard';
import MaintenanceList from './components/MaintenanceList';
import InspectionList from './components/InspectionList';
import FaultList from './components/FaultList';
import WorkOrderList from './components/WorkOrderList';
import Layout from './components/Layout';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/assets" element={<AssetList />} />
          <Route path="/maintenance" element={<MaintenanceList />} />
          <Route path="/inspections" element={<InspectionList />} />
          <Route path="/faults" element={<FaultList />} />
          <Route path="/work-orders" element={<WorkOrderList />} />
          <Route path="/locations" element={<LocationList />} />
          <Route path="/users" element={<UserList />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
