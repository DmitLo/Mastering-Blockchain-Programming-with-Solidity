//SPDX-License-Identifier: UNLICENSED
//pragma solidity ^0.4.23;
pragma solidity ^0.8.22;

import "contracts/token/ERC20/StandardToken.sol";
import "contracts/lifecycle/Pausable.sol";
//import "contracts/MSTToken.sol";


/**
 * @title Pausable token
 * @dev StandardToken modified with pausable transfers.
 **/
contract PausableToken is StandardToken, Pausable {

    function transfer(
        address _to,
        uint256 _value
    )
    public
    whenNotPaused
    virtual
    override (BasicToken, ERC20Basic) ////////////////////
    returns (bool)
    {
        return super.transfer(_to, _value);
    }

    function transferFrom(
        address _from,
        address _to,
        uint256 _value
    )
    public
    whenNotPaused
    virtual
    override (StandardToken)
    returns (bool)
    {
        return super.transferFrom(_from, _to, _value);
    }

    function approve(
        address _spender,
        uint256 _value
    )
    public
    whenNotPaused
    virtual
    override (StandardToken)
    returns (bool)
    {
        return super.approve(_spender, _value);
    }

    function increaseApproval(
        address _spender,
        uint _addedValue
    )
    public
    whenNotPaused
    virtual
    override (StandardToken)
    returns (bool success)
    {
        return super.increaseApproval(_spender, _addedValue);
    }

    function decreaseApproval(
        address _spender,
        uint _subtractedValue
    )
    public
    whenNotPaused
    virtual
    override
    returns (bool success)
    {
        return super.decreaseApproval(_spender, _subtractedValue);
    }
}