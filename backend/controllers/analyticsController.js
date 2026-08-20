import { dataStore } from '../services/dataStore.js';

export const getAnalytics = (req, res) => {
  try {
    const analytics = dataStore.getAnalyticsSummary();
    res.json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
