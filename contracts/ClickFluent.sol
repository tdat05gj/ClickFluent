// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract ClickFluent {
    address public immutable owner;
    uint256 public totalClicks;
    uint256 public constant CLICK_FEE = 600000000000; // 0.0000006 ETH in wei

    mapping(address => uint256) public userClicks;
    address[] public users;
    mapping(address => bool) public isUser;

    event Clicked(address indexed user, uint256 clicks);
    event Withdrawn(address indexed owner, uint256 amount);

    error NotOwner();
    error NoFunds();
    error IncorrectFee();
    error TransferFailed();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function click() external payable {
        if (msg.value != CLICK_FEE) revert IncorrectFee();
        
        // Cache storage read
        address sender = msg.sender;
        
        if (!isUser[sender]) {
            users.push(sender);
            isUser[sender] = true;
        }
        
        unchecked {
            userClicks[sender] = userClicks[sender] + 1;
            totalClicks = totalClicks + 1;
        }
        
        emit Clicked(sender, userClicks[sender]);
    }

    function getLeaderboard() external view returns (address[] memory, uint256[] memory) {
        uint256 len = users.length;
        uint256[] memory clicks = new uint256[](len);
        
        unchecked {
            for (uint256 i; i < len; ++i) {
                clicks[i] = userClicks[users[i]];
            }
        }
        
        return (users, clicks);
    }

    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        if (balance == 0) revert NoFunds();
        
        // Sử dụng assembly cho transfer hiệu quả nhất
        assembly {
            let success := call(gas(), caller(), balance, 0, 0, 0, 0)
            if iszero(success) {
                mstore(0x00, 0x90b8ec18) // TransferFailed() selector
                revert(0x1c, 0x04)
            }
        }
        
        emit Withdrawn(owner, balance);
    }

    function contractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    // Batch click function để tiết kiệm gas khi click nhiều lần
    function batchClick(uint256 count) external payable {
        if (count == 0) revert IncorrectFee();
        if (msg.value != CLICK_FEE * count) revert IncorrectFee();
        
        address sender = msg.sender;
        
        if (!isUser[sender]) {
            users.push(sender);
            isUser[sender] = true;
        }
        
        unchecked {
            userClicks[sender] += count;
            totalClicks += count;
        }
        
        emit Clicked(sender, userClicks[sender]);
    }
}
