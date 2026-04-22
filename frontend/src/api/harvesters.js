import api from './auth';

export const getHarvesters = async (params) => {
    return await api.get('harvesters/', { params });
};

export const createHarvester = async (data) => {
    return await api.post('harvesters/', data);
};

export const updateHarvester = async (id, data) => {
    return await api.patch(`harvesters/${id}/`, data);
};
