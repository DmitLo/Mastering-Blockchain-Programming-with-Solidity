//SPDX-License-Identifier: UNLICENSED
//pragma solidity ^0.4.23;
pragma solidity ^0.8.22;

//import "./ERC20.sol";
import "contracts/token/ERC20/ERC20.sol";


abstract contract DetailedERC20 is ERC20 {
    string public name;
    string public symbol;
    uint8 public decimals;

//    constructor(string _name, string _symbol, uint8 _decimals) public {
    constructor(string memory _name, string memory _symbol, uint8 _decimals) { //public
        name = _name;
        symbol = _symbol;
        decimals = _decimals;
    }
}