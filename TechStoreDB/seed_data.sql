-- TechStore Seed Data
-- SQL Server T-SQL

USE TechStoreDB; -- Ensure you are using the correct database
GO

-- 1. Insert Users (Password hashes are placeholders)
INSERT INTO Users (FullName, Email, PasswordHash, ShippingAddress, CreditCardInfo, ProfileImageUrl, IsAdmin)
VALUES 
('Admin User', 'admin@techstore.com', 'hashed_password_123', 'TechStore HQ, Silicon Valley', NULL, 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', 1),
('John Doe', 'john.doe@email.com', 'hashed_password_456', '123 Maple Street, Springfield', '4532-XXXX-XXXX-1234', 'https://api.dicebear.com/7.x/avataaars/svg?seed=john', 0),
('Jane Smith', 'jane.smith@email.com', 'hashed_password_789', '456 Oak Avenue, Metropolis', '5412-XXXX-XXXX-5678', 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane', 0);

-- 2. Insert Products
INSERT INTO Products (Name, Category, Brand, Stock, Price, ImageUrl, IsActive)
VALUES 
('Workstation Pro X1', 'Computers', 'TechCorp', 10, 1500.00, 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5', 1),
('UltraBook Air 13', 'Laptops', 'CloudNine', 25, 1200.00, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853', 1),
('Gaming Mouse RGB', 'Peripherals', 'SwiftStrike', 50, 45.00, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf', 1),
('Mechanical Keyboard K2', 'Peripherals', 'SwiftStrike', 30, 89.00, 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae', 1),
('USB-C Hub 7-in-1', 'Accessories', 'ConnectIt', 100, 35.00, 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3', 1),
('RTX 4080 Super', 'Components', 'Nvidia', 5, 1100.00, 'https://images.unsplash.com/photo-1591488320449-011701bb6704', 1),
('iPhone 15 Pro', 'Mobile Phones', 'Apple', 15, 999.00, 'https://images.unsplash.com/photo-1696446701796-da61225697cc', 1);

-- 3. Insert Coupons
INSERT INTO Coupons (Code, DiscountPercentage, IsActive)
VALUES 
('WELCOME5', 5, 1),
('TECH8', 8, 1),
('SUPER10', 10, 1);

-- 4. Insert Orders (Simulating some purchases)
-- John Doe (UserId 2) buys UltraBook Air 13 and Gaming Mouse
INSERT INTO Orders (UserId, CouponId, OrderDate, TotalAmount, Status)
VALUES (2, 1, GETDATE(), 1139.05, 'Completed'); -- (1200 - 5% = 1140... simplified calculation)

DECLARE @OrderID1 INT = SCOPE_IDENTITY();

INSERT INTO OrderDetails (OrderId, ProductId, Quantity, UnitPrice)
VALUES 
(@OrderID1, 2, 1, 1100.00),
(@OrderID1, 3, 1, 39.05);

-- Jane Smith (UserId 3) buys iPhone 15 Pro
INSERT INTO Orders (UserId, CouponId, OrderDate, TotalAmount, Status)
VALUES (3, NULL, GETDATE(), 999.00, 'Completed');

DECLARE @OrderID2 INT = SCOPE_IDENTITY();

INSERT INTO OrderDetails (OrderId, ProductId, Quantity, UnitPrice)
VALUES (@OrderID2, 7, 1, 999.00);

-- 5. Insert Reviews (For purchased products)
INSERT INTO Reviews (UserId, ProductId, Comment, Rating)
VALUES 
(2, 2, 'Amazing laptop, very fast and light!', 5),
(2, 3, 'The RGB is cool but the clicks are a bit loud.', 4),
(3, 7, 'Best phone I have ever had.', 5);

-- 6. Insert an active Cart for John Doe
INSERT INTO Cart (UserId)
VALUES (2);

DECLARE @CartID INT = SCOPE_IDENTITY();

INSERT INTO CartDetails (CartId, ProductId, Quantity, UnitPrice)
VALUES (@CartID, 6, 1, 1200.00); -- RTX 4080 in cart
GO
