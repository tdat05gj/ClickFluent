import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import "./App.css";

// Import images
import icon1 from './images/1.png';
import icon2 from './images/2.png';
import icon3 from './images/3.png';
import icon4 from './images/4.png';
import icon5 from './images/5.png';
import icon6 from './images/6.png';

const CONTRACT_ADDRESS = "0xF7246f2F01E4e8DDd08ede28499b8CEE1C828770";
const CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [],
    "name": "IncorrectFee",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NoFunds",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotOwner",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "TransferFailed",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "clicks",
        "type": "uint256"
      }
    ],
    "name": "Clicked",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "Withdrawn",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "CLICK_FEE",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "count",
        "type": "uint256"
      }
    ],
    "name": "batchClick",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "click",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "contractBalance",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getLeaderboard",
    "outputs": [
      {
        "internalType": "address[]",
        "name": "",
        "type": "address[]"
      },
      {
        "internalType": "uint256[]",
        "name": "",
        "type": "uint256[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "isUser",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalClicks",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "userClicks",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "users",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "withdraw",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

function App() {
  const [provider, setProvider] = useState();
  const [signer, setSigner] = useState();
  const [contract, setContract] = useState();
  const [account, setAccount] = useState("");
  const [totalClicks, setTotalClicks] = useState(0);
  const [myClicks, setMyClicks] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [isOwner, setIsOwner] = useState(false);
  const [contractBalance, setContractBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [batchCount, setBatchCount] = useState(1);
  const [transactionCount, setTransactionCount] = useState(0);
  const CLICK_FEE = "600000000000";

  useEffect(() => {
    async function init() {
      if (window.ethereum) {
        try {
          const _provider = new ethers.BrowserProvider(window.ethereum);
          setProvider(_provider);
          const _accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
          if (_accounts.length > 0) {
            setAccount(_accounts[0]);
            const _signer = await _provider.getSigner();
            setSigner(_signer);
            const _contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, _signer);
            setContract(_contract);
            
            // Get initial transaction count
            try {
              const txCount = await _provider.getTransactionCount(_accounts[0]);
              setTransactionCount(txCount);
              console.log("Initial transaction count:", txCount);
            } catch (error) {
              console.error("Error getting initial transaction count:", error);
            }
            
            await updateData(_contract, _accounts[0]);
          }
        } catch (error) {
          console.error("Error initializing:", error);
        }
      }
    }
    init();
    
    // Create floating particles
    createParticles();
  }, []);

  // Update transaction count when provider or account changes
  useEffect(() => {
    const updateTransactionCount = async () => {
      if (provider && account) {
        try {
          const txCount = await provider.getTransactionCount(account);
          setTransactionCount(txCount);
          console.log("Transaction count updated via effect:", txCount);
        } catch (error) {
          console.error("Error updating transaction count via effect:", error);
        }
      }
    };
    updateTransactionCount();
  }, [provider, account]);

  const createParticles = () => {
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles';
    document.body.appendChild(particlesContainer);

    for (let i = 0; i < 50; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.animationDelay = Math.random() * 8 + 's';
      particle.style.width = Math.random() * 6 + 2 + 'px';
      particle.style.height = particle.style.width;
      particlesContainer.appendChild(particle);
    }
  };

  async function updateData(_contract, user) {
    try {
      console.log("Updating data for user:", user);
      
      const total = await _contract.totalClicks();
      setTotalClicks(Number(total));
      
      const mine = await _contract.userClicks(user);
      setMyClicks(Number(mine));
      
      const [users, clicks] = await _contract.getLeaderboard();
      const data = users.map((u, i) => ({ address: u, clicks: Number(clicks[i]) }));
      data.sort((a, b) => b.clicks - a.clicks);
      setLeaderboard(data);
      
      const owner = await _contract.owner();
      const ownerLower = owner.toLowerCase();
      const userLower = user.toLowerCase();
      console.log("Owner:", ownerLower, "User:", userLower, "Is Owner:", ownerLower === userLower);
      setIsOwner(ownerLower === userLower);
      
      const balance = await _contract.contractBalance();
      setContractBalance(Number(balance));
      
      // Get transaction count from provider
      try {
        if (_contract.runner && _contract.runner.provider && user) {
          const txCount = await _contract.runner.provider.getTransactionCount(user);
          setTransactionCount(txCount);
          console.log("Transaction count updated:", txCount);
        } else if (provider && user) {
          const txCount = await provider.getTransactionCount(user);
          setTransactionCount(txCount);
          console.log("Transaction count updated:", txCount);
        } else {
          console.log("Provider or user not available for transaction count");
        }
      } catch (error) {
        console.error("Error getting transaction count:", error);
      }
      
      console.log("Data updated successfully");
    } catch (error) {
      console.error("Error updating data:", error);
    }
  }

  async function handleClick() {
    if (!contract) return;
    setLoading(true);
    try {
      if (batchCount === 1) {
        const tx = await contract.click({ value: CLICK_FEE });
        await tx.wait();
      } else {
        const totalFee = (BigInt(CLICK_FEE) * BigInt(batchCount)).toString();
        const tx = await contract.batchClick(batchCount, { value: totalFee });
        await tx.wait();
      }
      await updateData(contract, account);
      
      // Update transaction count after successful click
      if (provider && account) {
        try {
          const txCount = await provider.getTransactionCount(account);
          setTransactionCount(txCount);
          console.log("Transaction count after click:", txCount);
        } catch (error) {
          console.error("Error updating transaction count after click:", error);
        }
      }
      
      // Success animation
      createClickAnimation();
    } catch (err) {
      alert("Click failed: " + err.message);
    }
    setLoading(false);
  }

  const createClickAnimation = () => {
    const icons = [icon1, icon2, icon3, icon4, icon5, icon6];
    
    for (let i = 0; i < batchCount; i++) {
      setTimeout(() => {
        const element = document.createElement('div');
        element.className = 'click-decoration show';
        element.style.backgroundImage = `url(${icons[i % icons.length]})`;
        element.style.backgroundSize = 'contain';
        element.style.backgroundRepeat = 'no-repeat';
        element.style.backgroundPosition = 'center';
        element.style.left = Math.random() * window.innerWidth + 'px';
        element.style.top = window.innerHeight * 0.6 + 'px';
        document.body.appendChild(element);
        
        setTimeout(() => {
          if (document.body.contains(element)) {
            document.body.removeChild(element);
          }
        }, 3000);
      }, i * 200);
    }
  };

  async function handleWithdraw() {
    if (!contract) return;
    setLoading(true);
    try {
      const tx = await contract.withdraw();
      await tx.wait();
      await updateData(contract, account);
      
      // Update transaction count after successful withdraw
      if (provider && account) {
        try {
          const txCount = await provider.getTransactionCount(account);
          setTransactionCount(txCount);
          console.log("Transaction count after withdraw:", txCount);
        } catch (error) {
          console.error("Error updating transaction count after withdraw:", error);
        }
      }
    } catch (err) {
      alert("Withdraw failed: " + err.message);
    }
    setLoading(false);
  }

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getRankBadgeClass = (rank) => {
    if (rank === 1) return 'rank-badge rank-1';
    if (rank === 2) return 'rank-badge rank-2';
    if (rank === 3) return 'rank-badge rank-3';
    return 'rank-badge rank-other';
  };

  const getRankEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '🏅';
  };

  const getClickFeeInEth = () => {
    return parseFloat(ethers.formatEther(CLICK_FEE));
  };

  return (
    <div className="App">
      <div className="fluent-gradient-bg"></div>
      <div className="glass-overlay"></div>
      
      <header className="App-header">
        <h1>ClickFluent</h1>
        <p className="subtitle">
          Experience the future of blockchain interaction on Fluent Network. 
          Every click matters, every transaction counts, every user competes.
        </p>

        <div className="stats">
          <div className="glass-card stat-item">
            <div className="stat-value">{totalClicks.toLocaleString()}</div>
            <div className="stat-label">Total Clicks</div>
          </div>
          
          <div className="glass-card stat-item">
            <div className="stat-value">{myClicks.toLocaleString()}</div>
            <div className="stat-label">Your Clicks</div>
          </div>
          
          <div className="glass-card stat-item">
            <div className="stat-value">{transactionCount.toLocaleString()}</div>
            <div className="stat-label">Total Transactions</div>
          </div>
          
          {isOwner && (
            <div className="glass-card stat-item">
              <div className="stat-value">👑</div>
              <div className="stat-label">Owner Status</div>
            </div>
          )}
        </div>

        <div className="glass-card batch-controls">
          <div className="batch-controls-header">
            <label>Choose Batch Size:</label>
            <div className="fee-info">
              Fee: {(getClickFeeInEth() * batchCount).toFixed(7)} ETH
            </div>
          </div>
          
          <div className="batch-buttons">
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <button
                key={num}
                className={`batch-circle ${batchCount === num ? 'active' : ''}`}
                onClick={() => {
                  console.log('Batch button clicked:', num);
                  setBatchCount(num);
                }}
                disabled={loading || !contract}
              >
                <img src={[icon1, icon2, icon3, icon4, icon5, icon6][num - 1]} alt={`${num}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="buttons">
          <button 
            className={`click-btn ${loading ? 'loading' : ''}`}
            onClick={handleClick}
            disabled={loading || !contract}
          >
            {loading ? 'Processing...' : batchCount > 1 ? `Batch ${batchCount}x` : 'CLICK'}
          </button>
          
          {isOwner && (
            <button 
              className="withdraw-btn"
              onClick={handleWithdraw}
              disabled={loading || !contract}
            >
              {loading ? 'Processing...' : `💰 Withdraw (${parseFloat(ethers.formatEther(contractBalance)).toFixed(4)} ETH)`}
            </button>
          )}
        </div>

        <div className="leaderboard">
          <div className="glass-card">
            <h2>🏆 Top Clickers</h2>
            {leaderboard.length > 0 ? (
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Address</th>
                    <th>Clicks</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((row, index) => (
                    <tr 
                      key={row.address} 
                      className={row.address.toLowerCase() === account.toLowerCase() ? 'my-row' : ''}
                    >
                      <td>
                        <span className={getRankBadgeClass(index + 1)}>
                          {getRankEmoji(index + 1)} {index + 1}
                        </span>
                      </td>
                      <td>
                        <div className="address-display" title={row.address}>
                          {formatAddress(row.address)}
                        </div>
                      </td>
                      <td>{row.clicks.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>Loading leaderboard...</p>
            )}
          </div>
        </div>

        <div className="fluent-footer">
          <p>
            Built on <a href="https://fluent.xyz" target="_blank" rel="noopener noreferrer">Fluent Network</a> 
            - The EVM-compatible blockchain for the future
          </p>
          <p>
            🚀 Experience lightning-fast transactions with minimal fees on Fluent's innovative L2 solution
          </p>
        </div>
      </header>
    </div>
  );
}

export default App;
