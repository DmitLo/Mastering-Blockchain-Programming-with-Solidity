//SPDX-License-Identifier: UNLICENSED
//pragma solidity ^0.4.23;
pragma solidity ^0.8.22;

import "./BasicToken.sol";


/**
 * @title Burnable Token
 * @dev Token that can be irreversibly burned (destroyed).
 */
contract BurnableToken is BasicToken {

    event Burn(address indexed burner, uint256 value);

    /**
     * @dev Burns a specific amount of tokens.
   * @param _value The amount of token to be burned.
   */
    function burn(uint256 _value) public {
        _burn(msg.sender, _value);
    }

    function _burn(address _who, uint256 _value) internal {
        require(_value <= balances[_who]);
        // no need to require value <= totalSupply, since that would imply the
        // sender's balance is greater than the totalSupply, which *should* be an assertion failure

        balances[_who] = balances[_who] - _value; //sub
        totalSupply_ = totalSupply_ - _value; //sub
        emit Burn(_who, _value);
        emit Transfer(_who, address(0), _value);
    }

    /**
     * @dev Destroys `amount` tokens from `account`, deducting from the caller's
     * allowance.
     *
     * See {ERC20-_burn} and {ERC20-allowance}.
     *
     * Requirements:
     *
     * - the caller must have allowance for ``accounts``'s tokens of at least
     * `amount`.
     */
//    function burnFrom(address account, uint256 amount) public virtual {
//        uint256 decreasedAllowance = allowance(account, _msgSender()).sub(amount, "ERC20: burn amount exceeds allowance");
//
//        _approve(account, msgSender(), decreasedAllowance);
//        _burn(account, amount);
//    }

    // BurnableToken.sol

//    function burnFrom(address account, uint256 amount) public virtual {
//        uint256 decreasedAllowance = allowance(account, _msg.sender) - (amount, "ERC20: burn amount exceeds allowance");
//
//        approve(account, msg.sender, decreasedAllowance);
//        burn(account, amount);
//    }

//    function burnFrom(address account, uint256 amount) public virtual {
//        // В Solidity 0.8.x проверки на переполнение (overflow/underflow) встроены.
//        // Функция _spendAllowance сама проверит лимит и уменьшит его,
//        // либо выдаст ошибку "ERC20InsufficientAllowance", если лимита мало.
//        _spendAllowance(account, msg.sender, amount);
//
//        // Внутренняя функция для сжигания токенов
//        _burn(account, amount);
//    }





}