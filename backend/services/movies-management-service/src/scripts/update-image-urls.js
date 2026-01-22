const mongoose = require('mongoose');
require('dotenv').config();

const OLD_URL = 'https://store.epilanka.com';
const NEW_URL = 'https://store.epilanka.app';

async function updateImageUrls() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const db = mongoose.connection.db;
        const moviesCollection = db.collection('movies');

        // Find all movies with images
        const moviesWithImages = await moviesCollection.find({
            'images.url': { $regex: OLD_URL }
        }).toArray();

        console.log(`Found ${moviesWithImages.length} movies with old image URLs`);

        for (const movie of moviesWithImages) {
            const updatedImages = movie.images.map(img => {
                if (img.url.startsWith(OLD_URL)) {
                    return {
                        ...img,
                        url: img.url.replace(OLD_URL, NEW_URL)
                    };
                }
                return img;
            });

            await moviesCollection.updateOne(
                { _id: movie._id },
                { $set: { images: updatedImages } }
            );

            console.log(`Updated movie: ${movie.title} (${movie._id})`);
        }

        console.log('Migration complete!');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

updateImageUrls();
