import api from './auth';

export const getAdminStats = async () => {
    return await api.get('users/admin/dashboard/stats/');
};
