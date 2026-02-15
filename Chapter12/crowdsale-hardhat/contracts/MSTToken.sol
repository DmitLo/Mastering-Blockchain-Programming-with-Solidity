//SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.22;

import "contracts/token/ERC20/BurnableToken.sol";
import "contracts/token/ERC20/MintableToken.sol";
import "contracts/token/ERC20/PausableToken.sol";
import "./token/ERC20/DetailedERC20.sol";
/**
 * @title Mastering Solidity Token Contract
 * An ERC20 token which has the following features:
 * ERC20Burnable
 * ERC20Pausable
 * ERC20Mintable
 * ERC20Detailed
 */
contract MSTToken is
DetailedERC20, BurnableToken, MintableToken, PausableToken {
    /**
     * @dev Contract constructor accepts parameter and initialize the
     * token contract.
     * @param _name Name of the token.
     * @param _symbol Symbol of the token.
     * @param _decimals Decimals of the token.
     */
    constructor(
        string memory _name,
        string memory _symbol,
        uint8 _decimals
    )
    DetailedERC20(_name, _symbol, _decimals)
    {
        // solium-disable-previous-line no-empty-blocks
    }

    function approve(
        address _spender,
        uint256 _value
    )
    public
    override(StandardToken, PausableToken, ERC20) // Указываем обоих родителей
    returns (bool)
    {
        return super.approve(_spender, _value);
    }

    //проверим

    function transfer(address _to, uint256 _value)
    public
    override(PausableToken, BasicToken, ERC20Basic) // Invalid contract specified in override list: "StandardToken".
    returns (bool) {
        return super.transfer(_to, _value);
    }

    function transferFrom(address _from, address _to, uint256 _value)
    public
    override(StandardToken, PausableToken, ERC20)
    returns (bool) {
        return super.transferFrom(_from, _to, _value);
    }
    //------

    function decreaseApproval(
        address _spender,
        uint256 _subtractedValue
    )
    public
    override(StandardToken, PausableToken) // Объединяем родителей
    returns (bool success)
    {
        return super.decreaseApproval(_spender, _subtractedValue);
    }

    function increaseApproval(
        address _spender,
        uint256 _addedValue
    )
    public
    override(StandardToken, PausableToken) // Скорее всего, здесь тоже будет конфликт
    returns (bool success)
    {
        return super.increaseApproval(_spender, _addedValue);
    }

    function increaseAllowance(
        address spender,
        uint256 addedValue
    )
    public
    returns (bool) {
        // Получаем текущий лимит
        uint256 currentAllowance = allowance(msg.sender, spender);
        // Вызываем стандартный публичный approve
        // Он сам внутри себя найдет msg.sender и обновит значение
        approve(spender, currentAllowance + addedValue);
        return true;
    }

    function decreaseAllowance(
        address spender,
        uint256 requestedDecrease
    )
    public
    returns (bool) {
        uint256 currentAllowance = allowance(msg.sender, spender);
        // В Solidity 0.8+ проверка на отрицательное значение (underflow)
        // встроена по умолчанию, но require позволяет выдать понятную ошибку.
        require(currentAllowance >= requestedDecrease, "ERC20: decreased allowance below zero");

        // Обновляем значение через стандартный approve
        approve(spender, currentAllowance - requestedDecrease);
        return true;
    }

    // Добавьте это в контракт, чтобы исправить ошибку Undeclared identifier
    function _approve(address owner, address spender, uint256 amount) internal virtual {
        require(owner != address(0), "ERC20: approve from the zero address");
        require(spender != address(0), "ERC20: approve to the zero address");

        allowed[owner][spender] = amount;
        emit Approval(owner, spender, amount);
    }

    function burnFrom(address account, uint256 amount) public virtual {

        uint256 currentAllowance = allowance(account, msg.sender);
        require(currentAllowance >= amount, "ERC20: burn amount exceeds allowance");
        uint256 decreasedAllowance = currentAllowance - amount;
        // С подчеркиванием: (owner, spender, amount)
        _approve(account, msg.sender, decreasedAllowance);
        _burn(account, amount);
    }
}
