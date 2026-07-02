export const calculateDays = (startDate, endDate) => {
  if (!startDate || !endDate) return 1;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 0 ? 1 : diffDays;
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

export const ADD_ON_PRICES = {
  "Comprehensive Insurance": 25, // per day
  "GPS Navigator": 10,           // per day
  "Child Seat": 10,              // per day
  "Roadside Assistance": 15      // per day
};

export const calculateInvoice = (dailyRate, days, activeAddOns) => {
  const basePrice = dailyRate * days;
  
  let addOnPrice = 0;
  activeAddOns.forEach(addon => {
    if (ADD_ON_PRICES[addon]) {
      addOnPrice += ADD_ON_PRICES[addon] * days;
    }
  });

  const taxRate = 0.10; // 10% VAT/Sales Tax
  const taxPrice = (basePrice + addOnPrice) * taxRate;
  const totalPrice = basePrice + addOnPrice + taxPrice;

  return {
    basePrice,
    addOnPrice,
    taxPrice,
    totalPrice
  };
};

export const generateId = (prefix = 'bk') => {
  return `${prefix}-${Math.floor(100 + Math.random() * 900)}`;
};
