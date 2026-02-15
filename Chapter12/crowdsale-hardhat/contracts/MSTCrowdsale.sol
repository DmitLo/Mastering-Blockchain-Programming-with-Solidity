//SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.22;

import "contracts/crowdsale/emission/MintedCrowdsale.sol";
import "contracts/crowdsale/validation/TimedCrowdsale.sol";
import "contracts/crowdsale/validation/CappedCrowdsale.sol";
import "contracts/token/ERC20/ERC20.sol";
import "./token/ERC20/PausableToken.sol";

/**
 * @title Mastering Solidity Token Crowdsale contract.
 * @dev Contract accept ETH and mint new MSTToken for the ETH sender.
 * The Crowdsale has some features:
 * CappedCrowdsale: Max ETH cap the Crowdsale accept.
 * TimedCrowdsale: Crowdsale starts on openingTime and closes on closingTime.
 * MintedCrowdsale: The Crowdsale mints new token via the MSTToken contract.
 */
contract MSTCrowdsale is
MintedCrowdsale, TimedCrowdsale, CappedCrowdsale {

    /**
     * @dev Contract constructor accepts parameter and initialize the crowdsale.
     * @param _rate Rate for the Crowdsale contract.
     * @param _wallet Wallet address where ETH will be sent.
     * @param _token MSTToken address.
     * @param _openingTime Opening time of the Crowdsale.
     * @param _closingTime Closing time of the Crowdsale.
     * @param _cap Max cap in ETH for Crowdsale.
     */
    constructor(
        uint256 _rate,
        address payable _wallet,
        ERC20 _token,
        uint256 _openingTime,
        uint256 _closingTime,
        uint256 _cap
    )
    Crowdsale(_rate, _wallet, _token)
    TimedCrowdsale(_openingTime, _closingTime)
    CappedCrowdsale(_cap)
    {
        // solium-disable-previous-line no-empty-blocks
    }
    /**
 * @dev Overrides delivery behavior to support both base Crowdsale and MintedCrowdsale.
 */
    function _deliverTokens(
        address _beneficiary,
        uint256 _tokenAmount
    )
    internal
    override(Crowdsale, MintedCrowdsale) // Указываем обоих родителей
    {
        super._deliverTokens(_beneficiary, _tokenAmount);
    }

    /**
 * @dev Объединение проверок от всех базовых контрактов:
 * Crowdsale (база), CappedCrowdsale (лимит по капсу), TimedCrowdsale (время)
 */
    function _preValidatePurchase(
        address _beneficiary,
        uint256 _weiAmount
    )
    internal
    override(Crowdsale, CappedCrowdsale, TimedCrowdsale) // Указываем всех троих
    {
        // super вызовет проверку по всей цепочке наследования
        super._preValidatePurchase(_beneficiary, _weiAmount);
    }

    function isOpen() public view returns (bool) {
        return block.timestamp >= openingTime && block.timestamp <= closingTime;
    }

    /**
 * @dev Решение конфликта наследования для функции approve.
 * Вызывает логику и стандартного токена, и функционал паузы.
 */

}
