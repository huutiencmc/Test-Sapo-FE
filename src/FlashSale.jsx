import React, { useState, useEffect } from 'react';
import axios from 'axios';

function FlashSale() {
    const [products, setProducts] = useState([
        { id: 1, name: 'Áo thun nam', originalPrice: 200000, salePrice: 100000, stock: 500 },
        { id: 2, name: 'Quần jean nữ', originalPrice: 400000, salePrice: 200000, stock: 300 },
        { id: 3, name: 'Giày thể thao', originalPrice: 600000, salePrice: 300000, stock: 200 }
    ]);

    const [userPurchases, setUserPurchases] = useState({});
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const userId = 1;
    const MAX_PER_USER = 2;

    // Load từ localStorage khi component mount
    useEffect(() => {
        const saved = localStorage.getItem(`user_${userId}_purchases`);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                console.log('Loaded from localStorage:', parsed);
                setUserPurchases(parsed);
            } catch (e) {
                console.error('Error parsing localStorage:', e);
            }
        }
    }, []);

    // Tính tổng số đã mua
    const calculateTotalBought = (purchases) => {
        return Object.values(purchases).reduce((total, count) => total + count, 0);
    };

    const totalBought = calculateTotalBought(userPurchases);

    const handleBuy = async (productId) => {
        setLoading(true);
        setMessage('');

        // Log để debug
        console.log('Current purchases:', userPurchases);
        console.log('Total bought:', totalBought);


        // Kiểm tra sản phẩm cụ thể
        const currentProductBought = userPurchases[productId] || 0;
        if (currentProductBought >= MAX_PER_USER) {
            setMessage(` Bạn đã mua ${currentProductBought} sản phẩm này rồi!`);
            setLoading(false);
            return;
        }

        try {
            console.log('Sending request to backend...');
            const response = await axios.post('http://localhost:8081/api/flash-sale/order', {
                productId: productId,
                userId: userId,
                quantity: 1
            });

            console.log('Response from backend:', response.data);
            setMessage(' ' + response.data);

            // Cập nhật state purchases
            const newPurchases = {
                ...userPurchases,
                [productId]: (userPurchases[productId] || 0) + 1
            };

            console.log('New purchases:', newPurchases);
            console.log('New total:', calculateTotalBought(newPurchases));

            setUserPurchases(newPurchases);

            // Lưu vào localStorage
            localStorage.setItem(`user_${userId}_purchases`, JSON.stringify(newPurchases));

            // Cập nhật stock
            const remainingMatch = response.data.match(/còn lại:?\s*(\d+)/i);
            if (remainingMatch) {
                const remainingStock = parseInt(remainingMatch[1]);
                setProducts(products.map(product =>
                    product.id === productId
                        ? {...product, stock: remainingStock}
                        : product
                ));
            } else {
                setProducts(products.map(product =>
                    product.id === productId
                        ? {...product, stock: product.stock - 1}
                        : product
                ));
            }

        } catch (error) {
            console.error('Error details:', error);

            let errorMessage = '';
            if (error.response) {
                errorMessage = error.response.data?.error || error.response.data || 'Lỗi từ server';
            } else if (error.request) {
                errorMessage = 'Không thể kết nối đến server';
            } else {
                errorMessage = error.message;
            }

            setMessage(' ' + errorMessage);
        } finally {
            setLoading(false);
        }
    };


    return (
        <div style={{
            padding: '20px',
            maxWidth: '600px',
            margin: '0 auto',
            fontFamily: 'Arial, sans-serif'
        }}>
            <h1 style={{
                color: '#e74c3c',
                textAlign: 'center',
                borderBottom: '2px solid #e74c3c',
                paddingBottom: '10px'
            }}>
                ⚡ FLASH SALE - GIẢM 50% ⚡
            </h1>

            {/* Hiển thị số lượng đã mua */}
            <div style={{
                backgroundColor: '#3498db',
                color: 'white',
                padding: '15px',
                borderRadius: '5px',
                marginBottom: '15px',
                textAlign: 'center',
                fontSize: '18px',
                fontWeight: 'bold'
            }}>
                🛒 Bạn đã mua: {totalBought}/{MAX_PER_USER} sản phẩm
            </div>


            {/* Hiển thị thông báo */}
            {message && (
                <div style={{
                    padding: '12px',
                    margin: '15px 0',
                    backgroundColor: message.includes('✅') ? '#d4edda' : '#f8d7da',
                    color: message.includes('✅') ? '#155724' : '#721c24',
                    borderRadius: '5px',
                    border: `1px solid ${message.includes('✅') ? '#c3e6cb' : '#f5c6cb'}`,
                    textAlign: 'center',
                    fontWeight: 'bold'
                }}>
                    {message}
                </div>
            )}

            {/* Danh sách sản phẩm */}
            {products.map(product => {
                const productBought = userPurchases[product.id] || 0;
                const canBuy = totalBought < MAX_PER_USER &&
                    productBought < MAX_PER_USER &&
                    product.stock > 0;

                return (
                    <div key={product.id} style={{
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        padding: '15px',
                        margin: '15px 0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: '#fff',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        opacity: canBuy ? 1 : 0.7
                    }}>
                        <div>
                            <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>
                                {product.name}
                            </h3>
                            <div>
                                <span style={{
                                    textDecoration: 'line-through',
                                    color: '#999',
                                    marginRight: '10px',
                                    fontSize: '14px'
                                }}>
                                    {product.originalPrice.toLocaleString()}đ
                                </span>
                                <span style={{
                                    color: '#e74c3c',
                                    fontWeight: 'bold',
                                    fontSize: '18px'
                                }}>
                                    {product.salePrice.toLocaleString()}đ
                                </span>
                            </div>
                            <div style={{
                                marginTop: '5px',
                                color: product.stock > 0 ? '#27ae60' : '#e74c3c',
                                fontSize: '14px',
                                fontWeight: 'bold'
                            }}>
                                {product.stock > 0 ? `Còn ${product.stock} sản phẩm` : 'Hết hàng'}
                            </div>
                            {productBought > 0 && (
                                <div style={{
                                    color: '#f39c12',
                                    fontSize: '13px',
                                    marginTop: '5px'
                                }}>
                                    Đã mua: {productBought} sản phẩm
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => handleBuy(product.id)}
                            disabled={loading || !canBuy}
                            style={{
                                padding: '10px 25px',
                                backgroundColor: canBuy ? '#3498db' : '#95a5a6',
                                color: 'white',
                                border: 'none',
                                borderRadius: '5px',
                                cursor: canBuy ? 'pointer' : 'not-allowed',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                transition: 'all 0.3s',
                                opacity: loading ? 0.7 : 1
                            }}
                        >
                            {loading ? '⏳ Đang xử lý...' : '🛒 Mua ngay'}
                        </button>
                    </div>
                );
            })}

            <div style={{
                marginTop: '30px',
                padding: '15px',
                backgroundColor: '#f8f9fa',
                borderRadius: '5px',
                color: '#666',
                fontSize: '14px',
                textAlign: 'center',
                border: '1px dashed #ddd'
            }}>
                <strong>Lưu ý:</strong> Mỗi khách hàng chỉ được mua tối đa {MAX_PER_USER} sản phẩm
                <br />
                <small style={{ color: '#999' }}>User ID: {userId}</small>
                <br />
                <small style={{ color: '#999' }}>Đã mua: {totalBought}/{MAX_PER_USER} sản phẩm</small>
            </div>
        </div>
    );
}

export default FlashSale;