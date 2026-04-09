import asyncHandler from 'express-async-handler'
import { prisma } from '../config/prismaConfig.js';
import nodemailer from 'nodemailer';
export const createUser = asyncHandler(async (req, res) => {
    console.log("creating a user");
    let { email, name, image } = req.body;

    // Kiểm tra email có tồn tại không
    if (!email) {
        return res.status(400).json({ message: "Email là bắt buộc" });
    }

    try {
        // Tìm user bằng cách bỏ qua lỗi createdAt
        let userExists;
        try {
            userExists = await prisma.user.findUnique({
                where: { email: email },
                select: { id: true, email: true } // Chỉ select những field cần thiết
            });
        } catch (findError) {
            // Nếu có lỗi với createdAt, coi như user chưa tồn tại
            userExists = null;
        }

        if (!userExists) {
            // Tạo object data sạch
            const userData = {
                email,
                name: name || null,
                image: image || null,
                bookedVisits: [],
                favResidenciesID: []
            };

            const user = await prisma.user.create({ data: userData });
            res.send({
                message: "User registered successfully",
                user: user,
            });
        } else {
            res.status(201).send({ message: "User already registered" });
        }
    } catch (error) {
        console.error("Error creating user:", error);
        res.status(500).json({ message: "Lỗi khi tạo người dùng", error: error.message });
    }
})

export const bookVisit = asyncHandler(async (req, res) => {
    const { email, date } = req.body;
    const { id } = req.params;

    // Kiểm tra email có tồn tại không
    if (!email) {
        return res.status(400).json({ message: "Email là bắt buộc" });
    }

    // Kiểm tra date có tồn tại không
    if (!date) {
        return res.status(400).json({ message: "Ngày đặt lịch là bắt buộc" });
    }

    // Kiểm tra id có tồn tại không
    if (!id) {
        return res.status(400).json({ message: "ID bất động sản là bắt buộc" });
    }

    try {
        // Kiểm tra booking đã tồn tại - bỏ qua lỗi createdAt
        let alreadyBooked;
        try {
            alreadyBooked = await prisma.user.findUnique({
                where: { email },
                select: { bookedVisits: true },
            });
        } catch (findError) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        if (!alreadyBooked) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        // Kiểm tra xem người dùng đã đặt chưa
        if (alreadyBooked.bookedVisits.some((visit) => visit.id === id)) {
            return res.status(400).json({ message: "Chỗ ở này đã được bạn đặt trước" });
        }

        // Kiểm tra số lượng booking trong ngày
        const bookingsOnDate = alreadyBooked.bookedVisits.filter(
            (visit) => visit.date === date
        );

        if (bookingsOnDate.length >= 2) {
            return res.status(400).json({ message: "Bạn chỉ có thể đặt 2 bất động sản mỗi ngày" });
        }

        // Cập nhật booking vào database sử dụng raw MongoDB operation
        await prisma.$runCommandRaw({
            update: "User",
            updates: [
                {
                    q: { email: email },
                    u: {
                        $push: {
                            bookedVisits: { id, date }
                        }
                    }
                }
            ]
        });

        // Lấy thông tin của bất động sản
        const residency = await prisma.residency.findUnique({
            where: { id },
            select: {
                title: true,
                description: true,
                price: true,
                address: true,
                city: true,
                country: true,
                image: true,
                userEmail: true, // Gửi email cho chủ sở hữu của bất động sản
            }
        });

        // Nếu không tìm thấy residency
        if (!residency) {
            return res.status(404).json({ message: 'Residency not found' });
        }

        // Cấu hình email
        const transporter = nodemailer.createTransport({
            service: 'gmail', // Dùng dịch vụ Gmail, có thể thay đổi nếu bạn dùng dịch vụ khác
            auth: {
                user: 'thuphuong131203@gmail.com', // Thay bằng email của bạn
                pass: 'bxlnmwgleauufwiw'  // Thay bằng mật khẩu email của bạn
            }
        });

        // Nội dung email dưới dạng HTML
        const mailOptions = {
            from: 'thuphuong131203@gmail.com',
            to: residency.userEmail, // Gửi email cho chủ sở hữu của residency
            subject: 'Đặt lịch thăm quan mới cho bất động sản của bạn',
            html: `
                <html>
                    <head>
                        <style>
                            body {
                                font-family: Arial, sans-serif;
                                background-color: #f4f4f4;
                                color: #333;
                                line-height: 1.6;
                                padding: 20px;
                            }
                            .container {
                                max-width: 600px;
                                margin: 0 auto;
                                background-color: #fff;
                                padding: 20px;
                                border-radius: 8px;
                                box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
                            }
                            h2 {
                                text-align: center;
                                color: #4CAF50;
                            }
                            .info {
                                margin-bottom: 15px;
                            }
                            .info b {
                                color: #4CAF50;
                            }
                            .button {
                                display: block;
                                width: 100%;
                                text-align: center;
                                padding: 10px;
                                margin-top: 20px;
                                background-color: #4CAF50;
                                color: white;
                                text-decoration: none;
                                border-radius: 5px;
                            }
                            .footer {
                                margin-top: 30px;
                                text-align: center;
                                font-size: 12px;
                                color: #777;
                            }
                            .property-image {
                                max-width: 100%;
                                height: auto;
                                border-radius: 8px;
                                margin-bottom: 20px;
                            }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <h2>Đặt lịch thăm quan mới cho bất động sản của bạn</h2>
                            <p>Xin Chào,</p>
                            <p>Chúng tôi vui mừng thông báo với bạn rằng một chuyến thăm mới đã được đặt cho tài sản của bạn</p>
                            
                            <img src="${residency.image[0]}" alt="Property Image" class="property-image" />
                            
                            <div class="info">
                                <b>Tên Bất Động sản: </b> ${residency.title}<br>
                                <b>Mô tả chi tiết:</b> ${residency.description}<br>
                                <b>Giá:</b> $${residency.price}<br>
                                <b>Địa chỉ:</b> ${residency.address}, ${residency.city}, ${residency.country}<br>
                                <b>Ngày đặt lịch hẹn:</b> ${date}<br>
                            </div>
        
                            <a href="#" class="button">View Property</a>
        
                            <div class="footer">
                                <p>Thank you for using our platform.</p>
                                <p>Best Regards,<br>Your Company Name</p>
                            </div>
                        </div>
                    </body>
                </html>
            `
        };


        // Gửi email
        await transporter.sendMail(mailOptions);

        res.send("Chuyến thăm của bạn đã được đặt thành công và chủ sở hữu đã được thông báo.");
    } catch (err) {
        throw new Error(err.message);
    }
});

// function to get all bookings af a user
export const getAllBookings = asyncHandler(async (req, res) => {
    const { email } = req.body

    // Kiểm tra email có tồn tại không
    if (!email) {
        return res.status(400).json({ message: "Email là bắt buộc" });
    }

    try {
        // Tìm bookings bằng cách bỏ qua lỗi createdAt
        let bookings;
        try {
            bookings = await prisma.user.findUnique({
                where: { email },
                select: { bookedVisits: true }
            });
        } catch (findError) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        if (!bookings) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        res.status(200).send(bookings)
    } catch (err) {
        console.log(err)
        throw new Error(err.message);
    }

})

// function to cancel the booking
export const cancelBooking = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const { id } = req.params;

    // Kiểm tra email có tồn tại không
    if (!email) {
        return res.status(400).json({ message: "Email là bắt buộc" });
    }

    // Kiểm tra id có tồn tại không
    if (!id) {
        return res.status(400).json({ message: "ID booking là bắt buộc" });
    }

    try {
        // Tìm user bằng cách bỏ qua lỗi createdAt
        let user;
        try {
            user = await prisma.user.findUnique({
                where: { email: email },
                select: { bookedVisits: true }
            });
        } catch (findError) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        if (!user) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        const index = user.bookedVisits.findIndex((visit) => visit.id === id);
        if (index === -1) {
            return res.status(404).json({ message: "Không tìm thấy booking" });
        } else {
            user.bookedVisits.splice(index, 1);
            // Sử dụng raw MongoDB operation để update
            await prisma.$runCommandRaw({
                update: "User",
                updates: [
                    {
                        q: { email: email },
                        u: {
                            $set: {
                                bookedVisits: user.bookedVisits
                            }
                        }
                    }
                ]
            });
            res.send("Đã hủy đặt phòng thành công");
        }
    } catch (err) {
        throw new Error(err.message);
    }
})

// function to add a resd in favourite list user
export const toFav = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const { rid } = req.params;

    // Kiểm tra email có tồn tại không
    if (!email) {
        return res.status(400).json({ message: "Email là bắt buộc" });
    }

    // Kiểm tra rid có tồn tại không
    if (!rid) {
        return res.status(400).json({ message: "Residency ID là bắt buộc" });
    }

    try {
        // Tìm user bằng cách bỏ qua lỗi createdAt 
        let user;
        try {
            user = await prisma.user.findUnique({
                where: { email },
                select: { favResidenciesID: true } // Chỉ select field cần thiết
            });
        } catch (findError) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        if (!user) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        if (user.favResidenciesID.includes(rid)) {
            // Remove from favorites sử dụng raw MongoDB
            await prisma.$runCommandRaw({
                update: "User",
                updates: [
                    {
                        q: { email: email },
                        u: {
                            $pull: {
                                favResidenciesID: rid
                            }
                        }
                    }
                ]
            });
            res.send({ message: "Removed from favorites", email: email });
        } else {
            // Add to favorites sử dụng raw MongoDB
            await prisma.$runCommandRaw({
                update: "User",
                updates: [
                    {
                        q: { email: email },
                        u: {
                            $push: {
                                favResidenciesID: rid
                            }
                        }
                    }
                ]
            });
            res.send({ message: "Updated favorites", email: email });
        }
    } catch (err) {
        throw new Error(err.message);
    }
})

// function to get all favorites
export const getAllFavorites = asyncHandler(async (req, res) => {
    const { email } = req.body;

    // Kiểm tra email có tồn tại không
    if (!email) {
        return res.status(400).json({ message: "Email là bắt buộc" });
    }

    try {
        // Tìm favorites bằng cách bỏ qua lỗi createdAt
        let favResd;
        try {
            favResd = await prisma.user.findUnique({
                where: { email },
                select: { favResidenciesID: true }
            });
        } catch (findError) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        if (!favResd) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        res.status(200).send(favResd)
    } catch (err) {
        throw new Error(err.message);
    }
})