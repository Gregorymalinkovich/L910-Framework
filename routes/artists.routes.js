const DBHelper = require('../utils/dbHelper');

module.exports = (app) => {
    app.get('/artists', (req, res) => {
        try {
            const data = DBHelper.readDB('artists');
            res.status(200).json(data.artists);
        } catch (err) {
            res.status(500).json({ error: 'Ошибка получения списка артистов' });
        }
    });

    app.get('/artists/:id', (req, res) => {
        try {
            const data = DBHelper.readDB('artists');
            const artist = data.artists.find(a => a.id === req.params.id);
            
            if (artist) {
                res.status(200).json(artist);
            } else {
                res.status(404).json({ error: 'Артист не найден' });
            }
        } catch (err) {
            res.status(500).json({ error: 'Ошибка получения артиста' });
        }
    });

    app.post('/artists', (req, res) => {
        try {
            const data = DBHelper.readDB('artists');
            
            const newArtist = {
                id: DBHelper.generateId('a'),
                name: req.body.name || 'Новый артист',
                age: Number(req.body.age) || 25,
                isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
                birthDate: req.body.birthDate || new Date().toISOString(),
                specialty: req.body.specialty || 'Универсал',
                skills: Array.isArray(req.body.skills) ? req.body.skills : [],
                experience: Number(req.body.experience) || 0
            };

            data.artists.push(newArtist);
            
            if (DBHelper.writeDB('artists', data)) {
                res.status(201).json(newArtist);
            } else {
                res.status(500).json({ error: 'Ошибка сохранения артиста' });
            }
        } catch (err) {
            res.status(400).json({ error: 'Ошибка создания артиста', details: err.message });
        }
    });

    app.put('/artists/:id', (req, res) => {
        try {
            const data = DBHelper.readDB('artists');
            const index = data.artists.findIndex(a => a.id === req.params.id);

            if (index === -1) {
                return res.status(404).json({ error: 'Артист не найден' });
            }

            if (!req.body.name || !req.body.specialty) {
                return res.status(400).json({ error: 'Имя и специализация обязательны' });
            }

            data.artists[index] = {
                id: req.params.id,
                name: req.body.name,
                age: Number(req.body.age) || 0,
                isActive: Boolean(req.body.isActive),
                birthDate: req.body.birthDate || new Date().toISOString(),
                specialty: req.body.specialty,
                skills: Array.isArray(req.body.skills) ? req.body.skills : [],
                experience: Number(req.body.experience) || 0
            };

            if (DBHelper.writeDB('artists', data)) {
                res.status(200).json(data.artists[index]);
            } else {
                res.status(500).json({ error: 'Ошибка обновления артиста' });
            }
        } catch (err) {
            res.status(400).json({ error: 'Ошибка обновления артиста', details: err.message });
        }
    });

    app.patch('/artists/:id', (req, res) => {
        try {
            const data = DBHelper.readDB('artists');
            const index = data.artists.findIndex(a => a.id === req.params.id);

            if (index === -1) {
                return res.status(404).json({ error: 'Артист не найден' });
            }
            const updatedArtist = {
                ...data.artists[index],
                ...req.body,
                lastUpdated: new Date().toISOString(), 
                updateCount: (data.artists[index].updateCount || 0) + 1 
            };

            data.artists[index] = updatedArtist;

            if (DBHelper.writeDB('artists', data)) {
                res.status(200).json(updatedArtist);
            } else {
                res.status(500).json({ error: 'Ошибка обновления артиста' });
            }
        } catch (err) {
            res.status(400).json({ error: 'Ошибка обновления артиста', details: err.message });
        }
    });

    app.delete('/artists/:id', (req, res) => {
        try {
            const data = DBHelper.readDB('artists');
            const initialLength = data.artists.length;
            
            data.artists = data.artists.filter(a => a.id !== req.params.id);

            if (data.artists.length < initialLength) {
                if (DBHelper.writeDB('artists', data)) {
                    res.status(200).json({ message: 'Артист успешно удален' });
                } else {
                    res.status(500).json({ error: 'Ошибка удаления артиста' });
                }
            } else {
                res.status(404).json({ error: 'Артист не найден' });
            }
        } catch (err) {
            res.status(500).json({ error: 'Ошибка удаления артиста' });
        }
    });
};