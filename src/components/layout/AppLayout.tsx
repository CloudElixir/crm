import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export const AppLayout: React.FC = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden print:h-auto print:overflow-visible bg-[#F4F6FB] dark:bg-[#0E1324] font-sans antialiased transition-colors">
      {/* Fixed/Collapsible Sidebar (Hidden in Print) */}
      <div className="print:hidden">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={toggleSidebar}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden print:h-auto print:overflow-visible">
        <div className="print:hidden">
          <Topbar onToggleSidebar={toggleSidebar} />
        </div>
        <main className="flex-1 overflow-y-auto print:overflow-visible print:h-auto print:p-0 bg-[#F4F6FB] dark:bg-[#0E1324] transition-colors">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
