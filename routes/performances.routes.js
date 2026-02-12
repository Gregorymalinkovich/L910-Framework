const DBHelper = require('../utils/dbHelper');

module.exports = (app) => {
    app.get('/performances', (req, res) => {
        try {
            const data = DBHelper.readDB('performances');
            res.status(200).json(data.performances);
        } catch (err) {
            res.status(500).json({ error: 'Ошибка получения списка представлений' });
        }
    });

    app.get('/performances/:id', (req, res) => {
        try {
            const data = DBHelper.readDB('performances');
            const performance = data.performances.find(p => p.id === req.params.id);
            
            if (performance) {
                res.status(200).json(performance);
            } else {
                res.status(404).json({ error: 'Представление не найдено' });
            }
        } catch (err) {
            res.status(500).json({ error: 'Ошибка получения представления' });
        }
    });

    app.post('/performances', (req, res) => {
        try {
            const data = DBHelper.readDB('performances');
            
            const newPerformance = {
                id: DBHelper.generateId('p'),
                title: req.body.title || 'Новое представление',
                duration: Number(req.body.duration) || 60,
                isPremiere: Boolean(req.body.isPremiere),
                date: req.body.date || new Date().toISOString(),
                artists: Array.isArray(req.body.artists) ? req.body.artists : [],
                ticketsSold: Number(req.body.ticketsSold) || 0,
                rating: Number(req.body.rating) || 0.0
            };

            data.performances.push(newPerformance);
            
            if (DBHelper.writeDB('performances', data)) {
                res.status(201).json(newPerformance);
            } else {
                res.status(500).json({ error: 'Ошибка сохранения представления' });
            }
        } catch (err) {
            res.status(400).json({ error: 'Ошибка создания представления', details: err.message });
        }
    });

    app.put('/performances/:id', (req, res) => {
        try {
            const data = DBHelper.readDB('performances');
            const index = data.performances.findIndex(p => p.id === req.params.id);

            if (index === -1) {
                return res.status(404).json({ error: 'Представление не найдено' });
            }

            if (!req.body.title || !req.body.duration) {
                return res.status(400).json({ error: 'Название и длительность обязательны' });
            }

            data.performances[index] = {
                id: req.params.id,
                title: req.body.title,
                duration: Number(req.body.duration),
                isPremiere: Boolean(req.body.isPremiere),
                date: req.body.date || new Date().toISOString(),
                artists: Array.isArray(req.body.artists) ? req.body.artists : [],
                ticketsSold: Number(req.body.ticketsSold) || 0,
                rating: Number(req.body.rating) || 0.0
            };

            if (DBHelper.writeDB('performances', data)) {
                res.status(200).json(data.performances[index]);
            } else {
                res.status(500).json({ error: 'Ошибка обновления представления' });
            }
        } catch (err) {
            res.status(400).json({ error: 'Ошибка обновления представления', details: err.message });
        }
    });

    app.patch('/performances/:id', (req, res) => {
        try {
            const data = DBHelper.readDB('performances');
            const index = data.performances.findIndex(p => p.id === req.params.id);

            if (index === -1) {
                return res.status(404).json({ error: 'Представление не найдено' });
            }

            const updatedPerformance = {
                ...data.performances[index],
                ...req.body,
                lastModified: new Date().toISOString(), 
                views: (data.performances[index].views || 0) + 1 
            };

            data.performances[index] = updatedPerformance;

            if (DBHelper.writeDB('performances', data)) {
                res.status(200).json(updatedPerformance);
            } else {
                res.status(500).json({ error: 'Ошибка обновления представления' });
            }
        } catch (err) {
            res.status(400).json({ error: 'Ошибка обновления представления', details: err.message });
        }
    });

    app.delete('/performances/:id', (req, res) => {
        try {
            const data = DBHelper.readDB('performances');
            const initialLength = data.performances.length;
            
            data.performances = data.performances.filter(p => p.id !== req.params.id);

            if (data.performances.length < initialLength) {
                if (DBHelper.writeDB('performances', data)) {
                    res.status(200).json({ message: 'Представление успешно удалено' });
                } else {
                    res.status(500).json({ error: 'Ошибка удаления представления' });
                }
            } else {
                res.status(404).json({ error: 'Представление не найдено' });
            }
        } catch (err) {
            res.status(500).json({ error: 'Ошибка удаления представления' });
        }
    });

    app.get('/performances/:id/artists', (req, res) => {
        try {
            const perfData = DBHelper.readDB('performances');
            const artistsData = DBHelper.readDB('artists');
            
            const performance = perfData.performances.find(p => p.id === req.params.id);
            
            if (!performance) {
                return res.status(404).json({ error: 'Представление не найдено' });
            }

            const artists = artistsData.artists.filter(a => performance.artists.includes(a.id));
            res.status(200).json(artists);
        } catch (err) {
            res.status(500).json({ error: 'Ошибка получения артистов представления' });
        }
    });
};