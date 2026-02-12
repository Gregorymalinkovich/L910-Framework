const MyFramework = require('./framework/Myframework');
const DBHelper = require('./utils/dbHelper');
const app = new MyFramework();
const PORT = 3000;

app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

app.get('/', (req, res) => {
    res.status(200).json({
        name: 'Цирковой API',
        version: '1.0.0',
        status: 'running',
        endpoints: {
            artists: [
                'GET /artists',
                'GET /artists/:id',
                'POST /artists',
                'PUT /artists/:id',
                'PATCH /artists/:id',
                'DELETE /artists/:id'
            ],
            performances: [
                'GET /performances',
                'GET /performances/:id',
                'POST /performances',
                'PUT /performances/:id',
                'PATCH /performances/:id',
                'DELETE /performances/:id',
                'GET /performances/:id/artists'
            ]
        }
    });
});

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
        DBHelper.writeDB('artists', data);
        res.status(201).json(newArtist);
    } catch (err) {
        res.status(400).json({ error: 'Ошибка создания артиста' });
    }
});

app.put('/artists/:id', (req, res) => {
    try {
        const data = DBHelper.readDB('artists');
        const index = data.artists.findIndex(a => a.id === req.params.id);
        if (index === -1) {
            return res.status(404).json({ error: 'Артист не найден' });
        }
        
        data.artists[index] = {
            id: req.params.id,
            name: req.body.name || data.artists[index].name,
            age: Number(req.body.age) || data.artists[index].age,
            isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : data.artists[index].isActive,
            birthDate: req.body.birthDate || data.artists[index].birthDate,
            specialty: req.body.specialty || data.artists[index].specialty,
            skills: Array.isArray(req.body.skills) ? req.body.skills : data.artists[index].skills,
            experience: Number(req.body.experience) || data.artists[index].experience
        };
        
        DBHelper.writeDB('artists', data);
        res.status(200).json(data.artists[index]);
    } catch (err) {
        res.status(400).json({ error: 'Ошибка обновления артиста' });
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
        DBHelper.writeDB('artists', data);
        res.status(200).json(updatedArtist);
    } catch (err) {
        res.status(400).json({ error: 'Ошибка обновления артиста' });
    }
});

app.delete('/artists/:id', (req, res) => {
    try {
        const data = DBHelper.readDB('artists');
        const initialLength = data.artists.length;
        data.artists = data.artists.filter(a => a.id !== req.params.id);
        
        if (data.artists.length < initialLength) {
            DBHelper.writeDB('artists', data);
            res.status(200).json({ message: 'Артист успешно удален' });
        } else {
            res.status(404).json({ error: 'Артист не найден' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Ошибка удаления артиста' });
    }
});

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
        DBHelper.writeDB('performances', data);
        res.status(201).json(newPerformance);
    } catch (err) {
        res.status(400).json({ error: 'Ошибка создания представления' });
    }
});

app.put('/performances/:id', (req, res) => {
    try {
        const data = DBHelper.readDB('performances');
        const index = data.performances.findIndex(p => p.id === req.params.id);
        if (index === -1) {
            return res.status(404).json({ error: 'Представление не найдено' });
        }
        
        data.performances[index] = {
            id: req.params.id,
            title: req.body.title || data.performances[index].title,
            duration: Number(req.body.duration) || data.performances[index].duration,
            isPremiere: req.body.isPremiere !== undefined ? Boolean(req.body.isPremiere) : data.performances[index].isPremiere,
            date: req.body.date || data.performances[index].date,
            artists: Array.isArray(req.body.artists) ? req.body.artists : data.performances[index].artists,
            ticketsSold: Number(req.body.ticketsSold) || data.performances[index].ticketsSold,
            rating: Number(req.body.rating) || data.performances[index].rating
        };
        
        DBHelper.writeDB('performances', data);
        res.status(200).json(data.performances[index]);
    } catch (err) {
        res.status(400).json({ error: 'Ошибка обновления представления' });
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
        DBHelper.writeDB('performances', data);
        res.status(200).json(updatedPerformance);
    } catch (err) {
        res.status(400).json({ error: 'Ошибка обновления представления' });
    }
});

app.delete('/performances/:id', (req, res) => {
    try {
        const data = DBHelper.readDB('performances');
        const initialLength = data.performances.length;
        data.performances = data.performances.filter(p => p.id !== req.params.id);
        
        if (data.performances.length < initialLength) {
            DBHelper.writeDB('performances', data);
            res.status(200).json({ message: 'Представление успешно удалено' });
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

app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log('ЦИРКОВОЙ API ФРЕЙМВОРК');
    console.log('='.repeat(50));
    console.log(`Сервер запущен на порту ${PORT}`);
    console.log(`http://localhost:${PORT}`);
    console.log('='.repeat(50));
    console.log('Все эндпоинты загружены:');
    console.log('   GET, POST, PUT, PATCH, DELETE /artists');
    console.log('   GET, POST, PUT, PATCH, DELETE /performances');
    console.log('   GET /performances/:id/artists');
    console.log('='.repeat(50));
});