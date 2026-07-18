import React, { createContext, useContext, useState } from 'react';

const FamilyContext = createContext(null);

export const FamilyProvider = ({ children }) => {
  const [selectedMember, setSelectedMember] = useState('All');
  const [familyMembers, setFamilyMembers] = useState([
    { id: 'all', name: 'All', relation: 'All' },
    { id: 'myself', name: 'Myself', relation: 'Myself' },
    { id: 'mother', name: 'Mother', relation: 'Mother' },
    { id: 'father', name: 'Father', relation: 'Father' },
    { id: 'wife', name: 'Wife', relation: 'Wife' },
  ]);

  return (
    <FamilyContext.Provider
      value={{
        selectedMember,
        setSelectedMember,
        familyMembers,
        setFamilyMembers,
      }}
    >
      {children}
    </FamilyContext.Provider>
  );
};

export const useFamily = () => {
  const context = useContext(FamilyContext);
  if (!context) {
    throw new Error('useFamily must be used within FamilyProvider');
  }
  return context;
};
