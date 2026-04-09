import asyncHandler from 'express-async-handler';
import { prisma } from '../config/prismaConfig.js';

// Tạo một Residency mới
export const createResidency = asyncHandler(async (req, res) => {
    const { title, description, price, address, country, city, facilities, image, userEmail } = req.body.data;

    try {
        // Ensure image is an array (if it's not already)
        const imageArray = Array.isArray(image) ? image : [image];

        const residency = await prisma.residency.create({
            data: {
                title,
                description,
                price,
                address,
                country,
                city,
                facilities,
                image: imageArray, // Use the image array here
                owner: { connect: { email: userEmail } },
            }
        });

        res.status(201).json({ message: "Residency created successfully", residency });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export const getAllResidencies = asyncHandler(async (req, res) => {
    try {
        const residencies = await prisma.residency.findMany({
            orderBy: { createdAt: "desc" }
        });

        // Ensure that image is always an array (even if it's empty)
        const updatedResidencies = residencies.map(residency => ({
            ...residency,
            image: Array.isArray(residency.image) ? residency.image : [] // Ensure image is an array
        }));

        res.status(200).json(updatedResidencies);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Failed to fetch residencies" });
    }
});

// Lấy một Residency theo ID
export const getResidency = asyncHandler(async (req, res) => {
    const { id } = req.params;

    try {
        const residency = await prisma.residency.findUnique({
            where: { id },
        });

        if (!residency) {
            return res.status(404).json({ error: "Residency not found" });
        }

        // Ensure that image is always an array (even if it's empty)
        const updatedResidency = {
            ...residency,
            image: Array.isArray(residency.image) ? residency.image : [] // Ensure image is an array
        };

        res.status(200).json(updatedResidency);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: err.message });
    }
});

// Cập nhật một Residency
export const updateResidency = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { title, description, price, address, country, city, facilities, image, userEmail } = req.body.data;

    try {
        // Kiểm tra residency có tồn tại không
        const existingResidency = await prisma.residency.findUnique({
            where: { id },
        });

        if (!existingResidency) {
            return res.status(404).json({ error: "Residency not found" });
        }

        // Kiểm tra quyền sở hữu
        if (existingResidency.userEmail !== userEmail) {
            return res.status(403).json({ error: "You don't have permission to update this property" });
        }

        // Ensure image is an array
        const imageArray = Array.isArray(image) ? image : (image ? [image] : existingResidency.image);

        // Chuẩn bị data để update - chỉ update các field có giá trị và khác với giá trị hiện tại
        const updateData = {};
        
        // Chỉ update các field nếu có giá trị mới và khác với giá trị hiện tại
        if (title !== undefined && title !== null && title !== '' && title !== existingResidency.title) {
            updateData.title = title;
        }
        if (description !== undefined && description !== null && description !== '' && description !== existingResidency.description) {
            updateData.description = description;
        }
        if (price !== undefined && price !== null && price !== 0 && price !== existingResidency.price) {
            updateData.price = price;
        }
        if (country !== undefined && country !== null && country !== '' && country !== existingResidency.country) {
            updateData.country = country;
        }
        if (city !== undefined && city !== null && city !== '' && city !== existingResidency.city) {
            updateData.city = city;
        }
        if (facilities !== undefined && facilities !== null) {
            // So sánh facilities object
            const facilitiesChanged = JSON.stringify(facilities) !== JSON.stringify(existingResidency.facilities);
            if (facilitiesChanged) {
                updateData.facilities = facilities;
            }
        }
        if (imageArray && imageArray.length > 0) {
            // So sánh image array
            const imagesChanged = JSON.stringify(imageArray) !== JSON.stringify(existingResidency.image);
            if (imagesChanged) {
                updateData.image = imageArray;
            }
        }

        // Xử lý address đặc biệt vì có constraint unique
        // CHỈ update address nếu nó thực sự thay đổi (so sánh case-insensitive và trim)
        const newAddress = address ? address.trim() : '';
        const currentAddress = existingResidency.address ? existingResidency.address.trim() : '';
        
        if (address !== undefined && address !== null && address !== '' && 
            newAddress.toLowerCase() !== currentAddress.toLowerCase()) {
            // Kiểm tra xem address mới có tồn tại với userEmail này không
            const existingWithAddress = await prisma.residency.findFirst({
                where: {
                    address: newAddress,
                    userEmail: userEmail,
                    id: { not: id } // Loại trừ chính bản ghi hiện tại
                }
            });

            if (existingWithAddress) {
                return res.status(400).json({ 
                    error: "Địa chỉ này đã được sử dụng cho một bất động sản khác của bạn" 
                });
            }
            updateData.address = newAddress;
        }
        // Nếu address không thay đổi, KHÔNG thêm vào updateData để tránh vi phạm constraint

        // Chỉ update nếu có thay đổi
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ error: "Không có thay đổi nào để cập nhật" });
        }

        // Cập nhật residency
        const updatedResidency = await prisma.residency.update({
            where: { id },
            data: updateData
        });

        res.status(200).json({ message: "Residency updated successfully", residency: updatedResidency });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: err.message });
    }
});

// Xóa một Residency
export const deleteResidency = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { userEmail } = req.body || req.query; // Hỗ trợ cả body và query

    try {
        // Kiểm tra residency có tồn tại không
        const existingResidency = await prisma.residency.findUnique({
            where: { id },
        });

        if (!existingResidency) {
            return res.status(404).json({ error: "Residency not found" });
        }

        // Kiểm tra quyền sở hữu
        if (existingResidency.userEmail !== userEmail) {
            return res.status(403).json({ error: "You don't have permission to delete this property" });
        }

        // Xóa residency
        await prisma.residency.delete({
            where: { id },
        });

        res.status(200).json({ message: "Residency deleted successfully" });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: err.message });
    }
});