//SPDX-License-Identifier: UNLICENSED
//pragma solidity ^0.4.23;
pragma solidity ^0.8.22;

//import "../Crowdsale.sol";
//import "../../token/ERC20/MintableToken.sol";

import "contracts/crowdsale/Crowdsale.sol";
import "contracts/token/ERC20/MintableToken.sol";


/**
 * @title MintedCrowdsale
 * @dev Extension of Crowdsale contract whose tokens are minted in each purchase.
 * Token ownership should be transferred to MintedCrowdsale for minting.
 */
abstract contract MintedCrowdsale is Crowdsale {

    /**
     * @dev Overrides delivery by minting tokens upon purchase.
   * @param _beneficiary Token purchaser
   * @param _tokenAmount Number of tokens to be minted
   */
    function _deliverTokens(
        address _beneficiary,
        uint256 _tokenAmount
    )
    internal
    virtual
    override
    {
        //require(MintableToken(token).mint(_beneficiary, _tokenAmount));
        // Сначала приводим к адресу, затем к нужному контракту
        require(MintableToken(address(token)).mint(_beneficiary, _tokenAmount));

    }
}