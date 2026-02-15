//SPDX-License-Identifier: UNLICENSED
//pragma solidity ^0.4.23;
pragma solidity ^0.8.22;

import "./ERC20Basic.sol";


/**
 * @title ERC20 interface
 * @dev see https://github.com/ethereum/EIPs/issues/20
 */
//contract ERC20 is ERC20Basic {
abstract contract ERC20 is ERC20Basic {
    function allowance(address owner, address spender)
    public view virtual returns (uint256);

    function transferFrom(address from, address to, uint256 value)
    public virtual returns (bool);

    function approve(address spender, uint256 value) public virtual returns (bool);
    event Approval(
        address indexed owner,
        address indexed spender,
        uint256 value
    );
}