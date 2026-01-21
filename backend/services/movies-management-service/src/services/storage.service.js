const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

class StorageService {
    constructor() {
        this.s3Client = new S3Client({
            region: 'auto',
            endpoint: process.env.R2_ENDPOINT, // https://<account-id>.r2.cloudflarestorage.com
            credentials: {
                accessKeyId: process.env.R2_ACCESS_KEY_ID,
                secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
            },
        });
        this.bucketName = process.env.R2_BUCKET_NAME;
        // For R2 dev URL format: https://<bucket>.r2.dev
        // Replace store.epilanka.com with the actual public R2 dev URL or custom domain
        this.publicUrl = process.env.R2_PUBLIC_URL || `https://${this.bucketName}.r2.dev`;
    }

    async uploadImage(file, folder = 'movies') {
        const fileName = `${folder}/${Date.now()}-${file.originalname}`;

        const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: fileName,
            Body: file.buffer,
            ContentType: file.mimetype,
        });

        await this.s3Client.send(command);

        return {
            url: `${this.publicUrl}/${fileName}`,
            key: fileName,
        };
    }

    async deleteImage(key) {
        const command = new DeleteObjectCommand({
            Bucket: this.bucketName,
            Key: key,
        });

        await this.s3Client.send(command);
    }

    async getSignedUrl(key, expiresIn = 3600) {
        const command = new GetObjectCommand({
            Bucket: this.bucketName,
            Key: key,
        });

        return await getSignedUrl(this.s3Client, command, { expiresIn });
    }
}

module.exports = new StorageService();