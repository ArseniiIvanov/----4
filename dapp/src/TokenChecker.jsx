import { useState } from "react";
import { ethers } from "ethers";

const tokenAbi = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)"
];

const TOKEN_ADDRESS = "0x779877A7B0D9E8603169DdbD7836e478b4624789"; 

function TokenChecker({ provider }) {
  const [address, setAddress] = useState("");
  const [tokenInfo, setTokenInfo] = useState({ name: "", symbol: "", balance: "0" });
  const [loading, setLoading] = useState(false);

  async function checkBalance(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const validatedUserAddress = ethers.getAddress(address.trim());
      const validatedTokenAddress = ethers.getAddress(TOKEN_ADDRESS.trim());

      const contract = new ethers.Contract(validatedTokenAddress, tokenAbi, provider);
      
      const [name, symbol, decimals, rawBalance] = await Promise.all([
        contract.name(),
        contract.symbol(),
        contract.decimals(),
        contract.balanceOf(validatedUserAddress)
      ]);
      
      const formattedBalance = ethers.formatUnits(rawBalance, decimals);

      setTokenInfo({ name, symbol, balance: formattedBalance });
    } catch (err) {
      console.error("Detailed error:", err);
      alert("Ошибка: проверьте правильность адреса кошелька.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <h1>Token Balance Checker</h1>
      <form onSubmit={checkBalance}>
        <label>
          Wallet Address (Sepolia):
          <input 
            placeholder="0x..." 
            value={address} 
            onChange={(e) => setAddress(e.target.value)} 
            required
          />
        </label>
        <button type="submit" className="button" disabled={loading}>
          {loading ? "Checking..." : "Check Balance"}
        </button>
      </form>

      {tokenInfo.name && !loading && (
        <div className="balance" style={{ marginTop: "20px", borderTop: "1px solid #ccc", paddingTop: "10px" }}>
          <p>Token: <strong>{tokenInfo.name} ({tokenInfo.symbol})</strong></p>
          <p>User Balance: <span style={{ color: "#007bff" }}>{tokenInfo.balance} {tokenInfo.symbol}</span></p>
        </div>
      )}
    </div>
  );
}

export default TokenChecker;
