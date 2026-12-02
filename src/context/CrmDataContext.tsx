import React, { createContext, useContext, ReactNode } from 'react';
import { useQuotation } from './QuotationContext';

export interface CrmDataContextType extends ReturnType<typeof useQuotation> {}

const CrmDataContext = createContext<CrmDataContextType | undefined>(undefined);

export const CrmDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const quotationData = useQuotation();

  return (
    <CrmDataContext.Provider value={quotationData}>
      {children}
    </CrmDataContext.Provider>
  );
};

export const useCrmData = (): CrmDataContextType => {
  const context = useContext(CrmDataContext);
  if (!context) {
    return useQuotation();
  }
  return context;
};

export default CrmDataContext;
